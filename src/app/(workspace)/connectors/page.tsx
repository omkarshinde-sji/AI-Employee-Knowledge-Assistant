import { requireProfile } from "@/lib/auth";
import type { Connector } from "@/lib/types";

export const instant = false;

export default async function ConnectorsPage() {
  const { supabase } = await requireProfile();
  const { data } = await supabase
    .from("connectors")
    .select("id, slug, name, description, status, last_synced_at, document_count")
    .order("name");
  const connectors = (data ?? []) as Connector[];

  return (
    <div>
      <h1 className="text-3xl font-semibold">Connectors</h1>
      <p className="mt-2 max-w-2xl muted">
        Helix presents each internal platform as a connected knowledge source. This
        hackathon build uses a seeded Northstar corpus so the demo stays reliable.
      </p>
      <div className="mt-6 grid gap-4 md:grid-cols-2">
        {connectors.map((connector) => (
          <article key={connector.id} className="panel p-5">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-medium">{connector.name}</h2>
              <span className="rounded-full bg-[#3ee0c4]/15 px-3 py-1 text-xs text-[#3ee0c4]">
                {connector.status}
              </span>
            </div>
            <p className="mt-2 text-sm leading-6 muted">{connector.description}</p>
            <p className="mt-4 text-sm">{connector.document_count} documents indexed</p>
            <p className="mt-1 text-xs muted">
              Last sync {new Date(connector.last_synced_at).toLocaleString()}
            </p>
          </article>
        ))}
      </div>
    </div>
  );
}
