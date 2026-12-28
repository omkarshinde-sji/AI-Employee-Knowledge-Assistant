"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function DeleteDocumentButton({
  documentId,
  title,
}: {
  documentId: number;
  title: string;
}) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onDelete() {
    const confirmed = window.confirm(`Delete "${title}" from the knowledge library?`);
    if (!confirmed) return;

    setPending(true);
    setError(null);
    const response = await fetch(`/api/documents/${documentId}`, { method: "DELETE" });
    const payload = (await response.json()) as { error?: string };
    setPending(false);

    if (!response.ok) {
      setError(payload.error ?? "Could not delete document");
      return;
    }

    router.push("/knowledge");
    router.refresh();
  }

  return (
    <div>
      <button
        type="button"
        onClick={() => void onDelete()}
        disabled={pending}
        className="rounded-full border border-red-400/40 px-3 py-1 text-sm text-red-300 hover:bg-red-400/10 disabled:opacity-60"
      >
        {pending ? "Deleting..." : "Delete"}
      </button>
      {error ? <p className="mt-2 text-xs text-red-300">{error}</p> : null}
    </div>
  );
}
