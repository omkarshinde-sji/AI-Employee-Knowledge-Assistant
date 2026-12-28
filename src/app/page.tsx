import Link from "next/link";
import { ArrowRight, BookOpen, Link2, ShieldCheck, Sparkles } from "lucide-react";

const sources = ["Jira", "GitHub", "Google Drive", "Outlook", "Internal KB"];

export default function Home() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-6xl flex-col px-6 py-8">
      <header className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#3ee0c4] text-[#07111f] font-semibold">
            H
          </div>
          <div>
            <p className="text-sm uppercase tracking-[0.24em] text-[#3ee0c4]">Helix</p>
            <p className="text-sm muted">Northstar Technologies</p>
          </div>
        </div>
        <Link
          href="/login"
          className="rounded-full bg-white px-4 py-2 text-sm font-medium text-[#07111f]"
        >
          Open workspace
        </Link>
      </header>

      <section className="grid flex-1 items-center gap-10 py-16 lg:grid-cols-[1.2fr_0.8fr]">
        <div>
          <p className="mb-4 inline-flex rounded-full border border-white/10 px-3 py-1 text-xs uppercase tracking-[0.2em] text-[#7aa2ff]">
            AI employee knowledge assistant
          </p>
          <h1 className="max-w-3xl text-5xl font-semibold leading-tight tracking-tight">
            Ask once. Get the answer from every internal system.
          </h1>
          <p className="mt-5 max-w-2xl text-lg leading-8 muted">
            Helix searches Jira, GitHub, Drive, Outlook, and the internal knowledge base,
            then returns a grounded answer with source links. New hires stop waiting on
            seniors. Teams stop losing knowledge when people leave.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/login"
              className="inline-flex items-center gap-2 rounded-full bg-[#3ee0c4] px-5 py-3 font-medium text-[#07111f]"
            >
              Start the demo <ArrowRight size={16} />
            </Link>
            <a href="#how" className="rounded-full border border-white/10 px-5 py-3">
              See how it works
            </a>
          </div>
          <div className="mt-8 flex flex-wrap gap-2">
            {sources.map((source) => (
              <span key={source} className="rounded-full border border-white/10 px-3 py-1 text-sm muted">
                {source}
              </span>
            ))}
          </div>
        </div>

        <div className="panel p-6">
          <p className="text-sm muted">Live question</p>
          <p className="mt-3 text-xl font-medium">How do I get production access?</p>
          <div className="mt-5 rounded-2xl bg-black/20 p-4 text-sm leading-7">
            New hires do not get production access automatically. Complete the security
            module, get manager confirmation, then file a Jira Access Request. Platform
            on-call reviews tickets at 11:00 and 16:00 IST.
          </div>
          <div className="mt-4 flex flex-wrap gap-2 text-xs">
            <span className="rounded-full bg-[#3ee0c4]/15 px-3 py-1 text-[#3ee0c4]">Drive · Production Access Policy</span>
            <span className="rounded-full bg-[#7aa2ff]/15 px-3 py-1 text-[#7aa2ff]">Jira · NS-142</span>
          </div>
        </div>
      </section>

      <section id="how" className="grid gap-4 pb-16 md:grid-cols-3">
        <article className="panel p-5">
          <Sparkles className="text-[#3ee0c4]" />
          <h2 className="mt-4 text-lg font-medium">Natural language answers</h2>
          <p className="mt-2 text-sm leading-7 muted">
            Employees ask in plain English. Helix retrieves the most relevant company
            sources with hybrid keyword and semantic search.
          </p>
        </article>
        <article className="panel p-5">
          <Link2 className="text-[#7aa2ff]" />
          <h2 className="mt-4 text-lg font-medium">Citations you can open</h2>
          <p className="mt-2 text-sm leading-7 muted">
            Every answer points back to the Jira ticket, GitHub file, Drive policy,
            Outlook thread, or KB article it came from.
          </p>
        </article>
        <article className="panel p-5">
          <ShieldCheck className="text-[#f5c16c]" />
          <h2 className="mt-4 text-lg font-medium">Role-aware knowledge</h2>
          <p className="mt-2 text-sm leading-7 muted">
            HR-only documents stay with HR. Engineering users see the sources they are
            allowed to read, enforced in Supabase.
          </p>
        </article>
      </section>

      <footer className="flex items-center gap-2 pb-6 text-sm muted">
        <BookOpen size={16} />
        Built for onboarding, project delivery, and knowledge retention.
      </footer>
    </main>
  );
}
