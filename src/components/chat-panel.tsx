"use client";

import { FormEvent, useMemo, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { sourceLabel } from "@/lib/utils";
import type { ChatMessage, Citation } from "@/lib/types";

const SUGGESTIONS = [
  "How do I get production access?",
  "How does Payments API authentication work?",
  "Why was the last Payments deploy rolled back?",
  "Who owns the billing service?",
  "What should I finish in my first week?",
];

export function ChatPanel() {
  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [conversationId, setConversationId] = useState<string | undefined>();
  const [activeCitation, setActiveCitation] = useState<Citation | null>(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const lastCitations = useMemo(
    () => [...messages].reverse().find((message) => message.citations?.length)?.citations ?? [],
    [messages],
  );

  async function ask(nextQuestion: string) {
    const trimmed = nextQuestion.trim();
    if (!trimmed || pending) return;
    setPending(true);
    setError(null);
    setQuestion("");
    setMessages((current) => [...current, { role: "user", content: trimmed }]);

    const response = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ question: trimmed, conversationId }),
    });

    if (!response.ok || !response.body) {
      setPending(false);
      setError("Helix could not answer that question.");
      return;
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let buffer = "";
    let assistant = "";
    let citations: Citation[] = [];

    setMessages((current) => [...current, { role: "assistant", content: "", citations: [] }]);

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      const parts = buffer.split("\n\n");
      buffer = parts.pop() ?? "";

      for (const part of parts) {
        const line = part.replace(/^data: /, "").trim();
        if (!line || line === "[DONE]") continue;
        const payload = JSON.parse(line) as {
          type: string;
          token?: string;
          conversationId?: string;
          citations?: Citation[];
          error?: string;
        };
        if (payload.type === "meta") {
          if (payload.conversationId) setConversationId(payload.conversationId);
          citations = payload.citations ?? [];
        }
        if (payload.type === "token" && payload.token) {
          assistant += payload.token;
          const snapshot = assistant;
          setMessages((current) => {
            const next = [...current];
            next[next.length - 1] = { role: "assistant", content: snapshot, citations };
            return next;
          });
        }
        if (payload.type === "error") {
          setError(payload.error ?? "Chat failed");
        }
      }
    }

    setPending(false);
  }

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    await ask(question);
  }

  return (
    <div className="grid gap-5 xl:grid-cols-[1.4fr_0.8fr]">
      <section className="panel flex min-h-[72vh] flex-col p-5">
        <div className="flex-1 space-y-4 overflow-y-auto">
          {messages.length === 0 ? (
            <div>
              <h1 className="text-3xl font-semibold">Ask Helix</h1>
              <p className="mt-2 max-w-2xl muted">
                Search Northstar knowledge across Jira, GitHub, Drive, Outlook, and the
                internal KB. Answers stay grounded in sources you are allowed to see.
              </p>
              <div className="mt-6 flex flex-wrap gap-2">
                {SUGGESTIONS.map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => void ask(item)}
                    className="rounded-full border border-white/10 px-3 py-2 text-sm hover:bg-white/5"
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            messages.map((message, index) => (
              <article
                key={`${message.role}-${index}`}
                className={`max-w-3xl rounded-2xl px-4 py-3 ${
                  message.role === "user" ? "ml-auto bg-[#3ee0c4] text-[#07111f]" : "bg-black/20"
                }`}
              >
                {message.role === "assistant" ? (
                  <div className="prose prose-invert max-w-none text-sm leading-7">
                    <ReactMarkdown remarkPlugins={[remarkGfm]}>{message.content || "…"}</ReactMarkdown>
                  </div>
                ) : (
                  <p>{message.content}</p>
                )}
                {message.citations?.length ? (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {message.citations.map((citation) => (
                      <button
                        key={citation.chunk_id}
                        type="button"
                        onClick={() => setActiveCitation(citation)}
                        className="rounded-full bg-white/10 px-3 py-1 text-xs"
                      >
                        {sourceLabel(citation.source)} · {citation.title}
                      </button>
                    ))}
                  </div>
                ) : null}
              </article>
            ))
          )}
        </div>
        {error ? <p className="mt-3 text-sm text-red-300">{error}</p> : null}
        <form onSubmit={onSubmit} className="mt-4 flex gap-3">
          <input
            value={question}
            onChange={(event) => setQuestion(event.target.value)}
            placeholder="Ask about processes, APIs, incidents, or onboarding"
            className="flex-1 rounded-2xl border border-white/10 bg-black/20 px-4 py-3"
          />
          <button
            disabled={pending}
            className="rounded-2xl bg-[#3ee0c4] px-5 font-medium text-[#07111f] disabled:opacity-60"
          >
            {pending ? "Thinking" : "Ask"}
          </button>
        </form>
      </section>

      <aside className="panel p-5">
        <h2 className="text-lg font-medium">Sources</h2>
        <p className="mt-1 text-sm muted">Open a citation to inspect the original excerpt.</p>
        <div className="mt-4 space-y-3">
          {(activeCitation ? [activeCitation] : lastCitations).map((citation) => (
            <article key={citation.chunk_id} className="rounded-2xl border border-white/10 p-4">
              <p className="text-xs uppercase tracking-[0.16em] text-[#3ee0c4]">
                {sourceLabel(citation.source)}
              </p>
              <h3 className="mt-2 font-medium">{citation.title}</h3>
              <p className="mt-2 text-sm leading-6 muted">{citation.excerpt}</p>
              <a
                href={citation.url}
                target="_blank"
                rel="noreferrer"
                className="mt-3 inline-block text-sm text-[#7aa2ff]"
              >
                Open source
              </a>
            </article>
          ))}
        </div>
      </aside>
    </div>
  );
}
