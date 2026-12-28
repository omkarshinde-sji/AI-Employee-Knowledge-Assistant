import Link from "next/link";
import { notFound } from "next/navigation";
import { DeleteDocumentButton } from "@/components/delete-document-button";
import { requireProfile } from "@/lib/auth";
import { sourceLabel } from "@/lib/utils";
import type { DocumentRecord } from "@/lib/types";

export const instant = false;

export default async function KnowledgeDocumentPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { supabase, profile } = await requireProfile();
  const { id } = await params;
  const documentId = Number(id);
  if (!Number.isInteger(documentId) || documentId <= 0) notFound();

  const { data } = await supabase
    .from("documents")
    .select("id, title, source, url, team, visibility, summary, content, updated_at")
    .eq("id", documentId)
    .maybeSingle();

  if (!data) notFound();
  const document = data as DocumentRecord;

  return (
    <div>
      <Link href="/knowledge" className="text-sm text-[#7aa2ff]">
        Back to library
      </Link>
      <p className="mt-5 text-xs uppercase tracking-[0.16em] text-[#3ee0c4]">
        {sourceLabel(document.source)} · {document.team} · {document.visibility}
      </p>
      <div className="mt-3 flex flex-wrap items-start justify-between gap-4">
        <h1 className="text-3xl font-semibold">{document.title}</h1>
        {profile.role === "admin" ? (
          <DeleteDocumentButton documentId={document.id} title={document.title} />
        ) : null}
      </div>
      <p className="mt-3 max-w-3xl muted">{document.summary}</p>
      {document.url.startsWith("http") ? (
        <a href={document.url} className="mt-4 inline-block text-sm text-[#7aa2ff]">
          Open source
        </a>
      ) : null}
      <article className="panel mt-6 max-w-4xl p-6">
        <pre className="whitespace-pre-wrap font-sans text-sm leading-7">{document.content}</pre>
      </article>
    </div>
  );
}
