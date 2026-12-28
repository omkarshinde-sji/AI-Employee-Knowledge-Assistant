import Link from "next/link";
import { DeleteDocumentButton } from "@/components/delete-document-button";
import { requireProfile } from "@/lib/auth";
import { sourceLabel } from "@/lib/utils";
import type { DocumentRecord } from "@/lib/types";

export const instant = false;

export default async function KnowledgePage({
  searchParams,
}: {
  searchParams: Promise<{ source?: string }>;
}) {
  const { supabase, profile } = await requireProfile();
  const { source } = await searchParams;
  let query = supabase
    .from("documents")
    .select("id, title, source, url, team, visibility, summary, content, updated_at")
    .order("updated_at", { ascending: false });

  if (source) query = query.eq("source", source);
  const { data } = await query;
  const documents = (data ?? []) as DocumentRecord[];
  const isAdmin = profile.role === "admin";

  const sources = ["jira", "github", "drive", "outlook", "kb", "upload"];

  return (
    <div>
      <h1 className="text-3xl font-semibold">Knowledge library</h1>
      <p className="mt-2 muted">Browse the sources Helix can cite. Visibility follows your role.</p>
      <div className="mt-5 flex flex-wrap gap-2">
        <a href="/knowledge" className="rounded-full border border-white/10 px-3 py-1 text-sm">
          All
        </a>
        {sources.map((item) => (
          <a
            key={item}
            href={`/knowledge?source=${item}`}
            className="rounded-full border border-white/10 px-3 py-1 text-sm"
          >
            {sourceLabel(item)}
          </a>
        ))}
      </div>
      {documents.length === 0 ? (
        <p className="mt-8 text-sm muted">No documents in this view yet.</p>
      ) : (
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          {documents.map((document) => (
            <article key={document.id} className="panel p-5">
              <p className="text-xs uppercase tracking-[0.16em] text-[#3ee0c4]">
                {sourceLabel(document.source)} · {document.team}
              </p>
              <h2 className="mt-2 text-lg font-medium">{document.title}</h2>
              <p className="mt-2 text-sm leading-6 muted">{document.summary}</p>
              <div className="mt-4 flex flex-wrap items-center gap-3">
                <Link
                  href={`/knowledge/${document.id}`}
                  className="rounded-full bg-[#3ee0c4] px-3 py-1 text-sm font-medium text-[#07111f]"
                >
                  View doc
                </Link>
                {document.url.startsWith("http") ? (
                  <a href={document.url} className="text-sm text-[#7aa2ff]">
                    Open source
                  </a>
                ) : null}
                {isAdmin ? (
                  <DeleteDocumentButton documentId={document.id} title={document.title} />
                ) : null}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
