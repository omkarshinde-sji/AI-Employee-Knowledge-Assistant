"use client";

import { FormEvent, useState } from "react";

export function CaptureForm() {
  const [status, setStatus] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setStatus(null);
    const form = new FormData(event.currentTarget);
    const response = await fetch("/api/ingest", { method: "POST", body: form });
    const payload = (await response.json()) as { error?: string };
    setPending(false);
    if (!response.ok) {
      setStatus(payload.error ?? "Could not capture knowledge");
      return;
    }
    event.currentTarget.reset();
    setStatus("Knowledge captured and indexed. Ask Helix a follow-up question to cite it.");
  }

  return (
    <form onSubmit={onSubmit} className="panel max-w-2xl space-y-4 p-6">
      <label className="block text-sm">
        Title
        <input
          name="title"
          required
          className="mt-2 w-full rounded-xl border border-white/10 bg-black/20 px-3 py-3"
          placeholder="Payments retry handover notes"
        />
      </label>
      <label className="block text-sm">
        Notes
        <textarea
          name="notes"
          rows={8}
          className="mt-2 w-full rounded-xl border border-white/10 bg-black/20 px-3 py-3"
          placeholder="Paste the process, decision, or tribal knowledge you want Helix to remember."
        />
      </label>
      <label className="block text-sm">
        Text or markdown file
        <input name="file" type="file" accept=".txt,.md,.markdown" className="mt-2 block w-full text-sm" />
      </label>
      <div className="grid gap-4 md:grid-cols-2">
        <label className="block text-sm">
          Team
          <select name="team" className="mt-2 w-full rounded-xl border border-white/10 bg-black/20 px-3 py-3">
            <option value="company">Company</option>
            <option value="engineering">Engineering</option>
            <option value="hr">HR</option>
            <option value="operations">Operations</option>
          </select>
        </label>
        <label className="block text-sm">
          Visibility
          <select
            name="visibility"
            className="mt-2 w-full rounded-xl border border-white/10 bg-black/20 px-3 py-3"
          >
            <option value="company">Company</option>
            <option value="department">Department only</option>
          </select>
        </label>
      </div>
      <button
        disabled={pending}
        className="rounded-xl bg-[#3ee0c4] px-5 py-3 font-medium text-[#07111f] disabled:opacity-60"
      >
        {pending ? "Indexing..." : "Capture knowledge"}
      </button>
      {status ? <p className="text-sm muted">{status}</p> : null}
    </form>
  );
}
