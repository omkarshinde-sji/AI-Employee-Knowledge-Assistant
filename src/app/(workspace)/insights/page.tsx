import { requireProfile } from "@/lib/auth";

export const instant = false;

export default async function InsightsPage() {
  const { supabase, profile } = await requireProfile();

  const [{ count: questionCount }, { data: gaps }, { data: documents }, { data: messages }] =
    await Promise.all([
      supabase.from("messages").select("id", { count: "exact", head: true }).eq("role", "user"),
      supabase
        .from("knowledge_gaps")
        .select("id, question, created_at, status")
        .order("created_at", { ascending: false })
        .limit(8),
      supabase.from("documents").select("id, source"),
      supabase.from("messages").select("citations").eq("role", "assistant"),
    ]);

  const sourceCounts = new Map<string, number>();
  for (const document of documents ?? []) {
    sourceCounts.set(document.source, (sourceCounts.get(document.source) ?? 0) + 1);
  }

  const cited = new Map<string, number>();
  for (const message of messages ?? []) {
    const citations = Array.isArray(message.citations) ? message.citations : [];
    for (const citation of citations as { source?: string }[]) {
      if (!citation.source) continue;
      cited.set(citation.source, (cited.get(citation.source) ?? 0) + 1);
    }
  }

  const answered = questionCount ?? 0;
  const minutesSaved = answered * 12;

  return (
    <div>
      <h1 className="text-3xl font-semibold">Insights</h1>
      <p className="mt-2 muted">
        {profile.role === "admin"
          ? "Admin view of questions, gaps, and source usage."
          : "Your knowledge activity and the gaps Helix could not answer."}
      </p>
      <div className="mt-6 grid gap-4 md:grid-cols-3">
        <article className="panel p-5">
          <p className="text-sm muted">Questions asked</p>
          <p className="mt-2 text-3xl font-semibold">{answered}</p>
        </article>
        <article className="panel p-5">
          <p className="text-sm muted">Estimated minutes saved</p>
          <p className="mt-2 text-3xl font-semibold">{minutesSaved}</p>
        </article>
        <article className="panel p-5">
          <p className="text-sm muted">Open knowledge gaps</p>
          <p className="mt-2 text-3xl font-semibold">{gaps?.length ?? 0}</p>
        </article>
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <article className="panel p-5">
          <h2 className="text-lg font-medium">Indexed sources</h2>
          <ul className="mt-4 space-y-2 text-sm">
            {[...sourceCounts.entries()].map(([source, count]) => (
              <li key={source} className="flex justify-between">
                <span className="capitalize">{source}</span>
                <span>{count}</span>
              </li>
            ))}
          </ul>
        </article>
        <article className="panel p-5">
          <h2 className="text-lg font-medium">Most cited sources</h2>
          <ul className="mt-4 space-y-2 text-sm">
            {[...cited.entries()].length === 0 ? (
              <li className="muted">Ask a few questions to populate citations.</li>
            ) : (
              [...cited.entries()].map(([source, count]) => (
                <li key={source} className="flex justify-between">
                  <span className="capitalize">{source}</span>
                  <span>{count}</span>
                </li>
              ))
            )}
          </ul>
        </article>
      </div>

      <article className="panel mt-6 p-5">
        <h2 className="text-lg font-medium">Knowledge gaps</h2>
        <p className="mt-1 text-sm muted">
          These questions used to become Slack pings to senior teammates.
        </p>
        <ul className="mt-4 space-y-3">
          {(gaps ?? []).length === 0 ? (
            <li className="text-sm muted">No unanswered questions yet. Try asking something that is not in the corpus.</li>
          ) : (
            (gaps ?? []).map((gap) => (
              <li key={gap.id} className="rounded-xl border border-white/10 px-4 py-3 text-sm">
                {gap.question}
              </li>
            ))
          )}
        </ul>
      </article>
    </div>
  );
}
