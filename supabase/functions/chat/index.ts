import { withSupabase } from "npm:@supabase/server@1";
import OpenAI from "npm:openai@7";

type SearchHit = {
  chunk_id: number;
  document_id: number;
  title: string;
  heading: string | null;
  content: string;
  source: string;
  url: string;
  team: string;
  score: number;
};

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

function json(body: unknown, status = 200) {
  return Response.json(body, { status, headers: corsHeaders });
}

function buildPrompt(question: string, hits: SearchHit[]) {
  const context = hits
    .map(
      (hit, index) =>
        `[#${index + 1}] ${hit.title} (${hit.source})\nURL: ${hit.url}\n${hit.heading ? `Heading: ${hit.heading}\n` : ""}${hit.content}`,
    )
    .join("\n\n");

  return [
    {
      role: "system" as const,
      content:
        "You are Helix, the Northstar Technologies employee knowledge assistant. Answer only from the provided company sources. If the sources do not contain the answer, say you could not find it in the connected knowledge base and suggest capturing the missing knowledge. Cite sources inline like [1], [2]. Be concise, specific, and useful for employees and new hires.",
    },
    {
      role: "user" as const,
      content: `Question: ${question}\n\nSources:\n${context || "No sources retrieved."}`,
    },
  ];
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

    try {
    const body = (await req.json()) as { question?: string; conversationId?: string };
    const question = body.question?.trim();
    if (!question) return json({ error: "Question is required" }, 400);

    const supabase = ctx.supabase;
    let conversationId = body.conversationId;
    if (!conversationId) {
      const { data: conversation, error } = await supabase
        .from("conversations")
        .insert({ user_id: userId, title: question.slice(0, 80) })
        .select("id")
        .single();
      if (error || !conversation) {
        return json({ error: error?.message ?? "Could not start chat" }, 500);
      }
      conversationId = conversation.id;
    }

    await supabase.from("messages").insert({
      conversation_id: conversationId,
      role: "user",
      content: question,
    });

    const openai = new OpenAI({ apiKey: openaiKey });
    const embeddingResponse = await openai.embeddings.create({
      model: "text-embedding-3-small",
      input: question,
    });
    const embedding = embeddingResponse.data[0].embedding;

    const { data, error: searchError } = await supabase.rpc("hybrid_search", {
      query_text: question,
      query_embedding: embedding,
      match_count: 8,
    });
    if (searchError) return json({ error: searchError.message }, 500);

    const hits = (data ?? []) as SearchHit[];
    const citations = hits.slice(0, 5).map((hit) => ({
      document_id: hit.document_id,
      chunk_id: hit.chunk_id,
      title: hit.title,
      source: hit.source,
      url: hit.url,
      heading: hit.heading,
      excerpt: hit.content.slice(0, 280),
    }));

    const encoder = new TextEncoder();

    if (hits.length === 0) {
      await supabase.from("knowledge_gaps").insert({ user_id: userId, question });
      const fallback =
        "I could not find this in Northstar's connected knowledge. I logged it as a knowledge gap so the team can capture the missing source.";
      await supabase.from("messages").insert({
        conversation_id: conversationId,
        role: "assistant",
        content: fallback,
        citations: [],
      });

      const stream = new ReadableStream({
        start(controller) {
          controller.enqueue(
            encoder.encode(
              `data: ${JSON.stringify({ type: "meta", conversationId, citations: [] })}\n\n`,
            ),
          );
          controller.enqueue(
            encoder.encode(`data: ${JSON.stringify({ type: "token", token: fallback })}\n\n`),
          );
          controller.enqueue(encoder.encode("data: [DONE]\n\n"));
          controller.close();
        },
      });

      return new Response(stream, {
        headers: {
          ...corsHeaders,
          "Content-Type": "text/event-stream",
          "Cache-Control": "no-cache",
        },
      });
    }

    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      temperature: 0.2,
      stream: true,
      messages: buildPrompt(question, hits),
    });

    const stream = new ReadableStream({
      async start(controller) {
        controller.enqueue(
          encoder.encode(
            `data: ${JSON.stringify({ type: "meta", conversationId, citations })}\n\n`,
          ),
        );

        let answer = "";
        try {
          for await (const part of completion) {
            const token = part.choices[0]?.delta?.content ?? "";
            if (!token) continue;
            answer += token;
            controller.enqueue(
              encoder.encode(`data: ${JSON.stringify({ type: "token", token })}\n\n`),
            );
          }

          await supabase.from("messages").insert({
            conversation_id: conversationId,
            role: "assistant",
            content: answer,
            citations,
          });
          await supabase
            .from("conversations")
            .update({ updated_at: new Date().toISOString() })
            .eq("id", conversationId);

          controller.enqueue(encoder.encode("data: [DONE]\n\n"));
          controller.close();
        } catch (error) {
          const message = error instanceof Error ? error.message : "Chat failed";
          controller.enqueue(
            encoder.encode(`data: ${JSON.stringify({ type: "error", error: message })}\n\n`),
          );
          controller.close();
        }
      },
    });

    return new Response(stream, {
      headers: {
        ...corsHeaders,
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache",
      },
    });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Chat failed";
      return json({ error: message }, 500);
    }
  }),
};
