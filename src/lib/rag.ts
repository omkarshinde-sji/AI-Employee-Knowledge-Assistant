import type { SupabaseClient } from "@supabase/supabase-js";
import { embedTexts } from "@/lib/openai";
import type { Citation, SearchHit } from "@/lib/types";

export async function retrieveContext(
  supabase: SupabaseClient,
  question: string,
) {
  const [embedding] = await embedTexts([question]);
  const { data, error } = await supabase.rpc("hybrid_search", {
    query_text: question,
    query_embedding: embedding,
    match_count: 8,
  });

  if (error) {
    throw new Error(error.message);
  }

  const hits = (data ?? []) as SearchHit[];
  const citations: Citation[] = hits.slice(0, 5).map((hit) => ({
    document_id: hit.document_id,
    chunk_id: hit.chunk_id,
    title: hit.title,
    source: hit.source,
    url: hit.url,
    heading: hit.heading,
    excerpt: hit.content.slice(0, 280),
  }));

  return { hits, citations };
}

export function buildGroundedPrompt(question: string, hits: SearchHit[]) {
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
