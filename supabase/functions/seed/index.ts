import { withSupabase } from "npm:@supabase/server@1";
import OpenAI from "npm:openai@7";
import { CONNECTORS, DEMO_USERS, DOCUMENTS } from "../_shared/corpus.ts";
import { chunkText } from "../_shared/chunk.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

function json(body: unknown, status = 200) {
  return Response.json(body, { status, headers: corsHeaders });
}

async function embedAll(openai: OpenAI, texts: string[]) {
  const embeddings: number[][] = [];
  for (let i = 0; i < texts.length; i += 20) {
    const batch = texts.slice(i, i + 20);
    const response = await openai.embeddings.create({
      model: "text-embedding-3-small",
      input: batch,
    });
    embeddings.push(
      ...response.data.sort((a, b) => a.index - b.index).map((item) => item.embedding),
    );
  }
  return embeddings;
}

export default {
  fetch: withSupabase({ auth: "secret" }, async (_req, ctx) => {
    const openaiKey = Deno.env.get("OPENAI_API_KEY");
    if (!openaiKey) return json({ error: "Missing OPENAI_API_KEY secret" }, 500);

    try {
    const supabase = ctx.supabaseAdmin;
    const openai = new OpenAI({ apiKey: openaiKey });

    const { data: existing, error: listError } = await supabase.auth.admin.listUsers();
    if (listError) return json({ error: listError.message }, 500);

    for (const user of DEMO_USERS) {
      const found = existing.users.find((item) => item.email === user.email);
      const metadata = {
        full_name: user.full_name,
        title: user.title,
        department: user.department,
        role: user.role,
      };

      let userId = found?.id;
      if (!found) {
        const { data, error } = await supabase.auth.admin.createUser({
          email: user.email,
          password: user.password,
          email_confirm: true,
          app_metadata: metadata,
        });
        if (error || !data.user) return json({ error: error?.message ?? "Could not create user" }, 500);
        userId = data.user.id;
      } else {
        const { error } = await supabase.auth.admin.updateUserById(found.id, {
          password: user.password,
          app_metadata: metadata,
        });
        if (error) return json({ error: error.message }, 500);
      }

      const { error: profileError } = await supabase.from("profiles").upsert({
        id: userId,
        email: user.email,
        ...metadata,
      });
      if (profileError) return json({ error: profileError.message }, 500);
    }

    await supabase.from("document_chunks").delete().neq("id", 0);
    await supabase.from("documents").delete().neq("id", 0);
    await supabase.from("connectors").delete().neq("id", 0);

    const counts = Object.fromEntries(CONNECTORS.map((connector) => [connector.slug, 0]));
    for (const doc of DOCUMENTS) {
      counts[doc.source] = (counts[doc.source] ?? 0) + 1;
    }

    const { error: connectorError } = await supabase.from("connectors").insert(
      CONNECTORS.map((connector) => ({
        ...connector,
        status: "connected",
        last_synced_at: new Date().toISOString(),
        document_count: counts[connector.slug] ?? 0,
      })),
    );
    if (connectorError) return json({ error: connectorError.message }, 500);

    let indexed = 0;
    for (const doc of DOCUMENTS) {
      const { data: inserted, error } = await supabase
        .from("documents")
        .insert(doc)
        .select("id")
        .single();
      if (error || !inserted) {
        return json({ error: error?.message ?? `Failed to insert ${doc.title}` }, 500);
      }

      const chunks = chunkText(`${doc.title}\n\n${doc.content}`);
      const embeddings = await embedAll(
        openai,
        chunks.map((chunk) => chunk.content),
      );

      const { error: chunkError } = await supabase.from("document_chunks").insert(
        chunks.map((chunk, index) => ({
          document_id: inserted.id,
          heading: chunk.heading,
          content: chunk.content,
          chunk_index: index,
          embedding: embeddings[index],
        })),
      );
      if (chunkError) return json({ error: chunkError.message }, 500);
      indexed += 1;
    }

    return json({
      ok: true,
      users: DEMO_USERS.length,
      documents: indexed,
    });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Seed failed";
      return json({ error: message }, 500);
    }
  }),
};
