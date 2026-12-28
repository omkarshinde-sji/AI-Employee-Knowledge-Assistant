import { withSupabase } from "npm:@supabase/server@1";
import OpenAI from "npm:openai@7";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

function json(body: unknown, status = 200) {
  return Response.json(body, { status, headers: corsHeaders });
}

function chunkText(text: string, size = 900, overlap = 120) {
  const normalized = text.replace(/\r\n/g, "\n").trim();
  if (!normalized) return [];

  const paragraphs = normalized.split(/\n{2,}/);
  const chunks: { heading: string | null; content: string }[] = [];
  let heading: string | null = null;
  let buffer = "";

  const flush = () => {
    const content = buffer.trim();
    if (content) chunks.push({ heading, content });
    buffer = "";
  };

  for (const paragraph of paragraphs) {
    const trimmed = paragraph.trim();
    if (!trimmed) continue;
    if (/^#{1,3}\s+/.test(trimmed) || /^[A-Z][A-Za-z0-9 /&-]{3,60}$/.test(trimmed)) {
      heading = trimmed.replace(/^#{1,3}\s+/, "");
    }
    if ((buffer + "\n\n" + trimmed).length > size && buffer) {
      flush();
      buffer = trimmed;
    } else {
      buffer = buffer ? `${buffer}\n\n${trimmed}` : trimmed;
    }
  }
  flush();

  if (chunks.length === 0) {
    chunks.push({ heading: null, content: normalized.slice(0, size) });
  }

  return chunks.map((chunk, index) => ({
    ...chunk,
    content:
      index > 0 && overlap > 0
        ? `${chunks[index - 1].content.slice(-overlap)}\n${chunk.content}`
        : chunk.content,
  }));
}

export default {
  fetch: withSupabase({ auth: "user" }, async (req, ctx) => {
    if (req.method === "OPTIONS") {
      return new Response("ok", { headers: corsHeaders });
    }

    const userId = ctx.userClaims?.id ?? ctx.jwtClaims?.sub;
    if (!userId) return json({ error: "Unauthorized" }, 401);

    const openaiKey = Deno.env.get("OPENAI_API_KEY");
    if (!openaiKey) return json({ error: "Missing OPENAI_API_KEY secret" }, 500);

    const form = await req.formData();
    const title = String(form.get("title") ?? "").trim();
    const notes = String(form.get("notes") ?? "").trim();
    const team = String(form.get("team") ?? "company");
    const visibility = String(form.get("visibility") ?? "company");
    const file = form.get("file");

    let content = notes;
    let filename: string | null = null;
    const supabase = ctx.supabase;

    if (file instanceof File && file.size > 0) {
      filename = file.name;
      const text = await file.text();
      content = [notes, text].filter(Boolean).join("\n\n");
      const path = `${userId}/${Date.now()}-${file.name}`;
      await supabase.storage.from("knowledge-uploads").upload(path, file, {
        contentType: file.type || "text/plain",
        upsert: false,
      });
    }

    if (!title || !content) {
      return json({ error: "Title and notes or a text file are required" }, 400);
    }

    const { data: job, error: jobError } = await supabase
      .from("ingest_jobs")
      .insert({ user_id: userId, filename, status: "processing" })
      .select("id")
      .single();
    if (jobError || !job) {
      return json({ error: jobError?.message ?? "Could not create ingest job" }, 500);
    }

    const { data: document, error: documentError } = await supabase
      .from("documents")
      .insert({
        title,
        source: "upload",
        url: `helix://uploads/${job.id}`,
        team,
        visibility,
        summary: content.slice(0, 180),
        content,
        owner_id: userId,
      })
      .select("id")
      .single();

    if (documentError || !document) {
      await supabase
        .from("ingest_jobs")
        .update({ status: "failed", error: documentError?.message ?? "Insert failed" })
        .eq("id", job.id);
      return json({ error: documentError?.message ?? "Could not save document" }, 500);
    }

    try {
      const chunks = chunkText(`${title}\n\n${content}`);
      const openai = new OpenAI({ apiKey: openaiKey });
      const embeddingResponse = await openai.embeddings.create({
        model: "text-embedding-3-small",
        input: chunks.map((chunk) => chunk.content),
      });
      const embeddings = embeddingResponse.data
        .sort((a, b) => a.index - b.index)
        .map((item) => item.embedding);

      const { error: chunkError } = await supabase.from("document_chunks").insert(
        chunks.map((chunk, index) => ({
          document_id: document.id,
          heading: chunk.heading,
          content: chunk.content,
          chunk_index: index,
          embedding: embeddings[index],
        })),
      );
      if (chunkError) throw chunkError;

      await supabase
        .from("ingest_jobs")
        .update({ status: "ready", document_id: document.id })
        .eq("id", job.id);

      return json({ ok: true, documentId: document.id });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Indexing failed";
      await supabase.from("ingest_jobs").update({ status: "failed", error: message }).eq("id", job.id);
      return json({ error: message }, 500);
    }
  }),
};
