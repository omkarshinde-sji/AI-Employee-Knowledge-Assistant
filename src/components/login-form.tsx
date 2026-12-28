"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

const DEMOS = [
  {
    label: "New hire",
    email: "nina.patel@northstar.demo",
    hint: "Engineering · asks onboarding questions",
  },
  {
    label: "Staff engineer",
    email: "arjun.mehta@northstar.demo",
    hint: "Engineering · API and incident knowledge",
  },
  {
    label: "HR admin",
    email: "meera.iyer@northstar.demo",
    hint: "HR · can open people policies",
  },
];

export function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState(DEMOS[0].email);
  const [password, setPassword] = useState("HelixDemo#2026");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function signIn(nextEmail = email, nextPassword = password) {
    setPending(true);
    setError(null);
    const supabase = createClient();
    const { error: signInError } = await supabase.auth.signInWithPassword({
      email: nextEmail,
      password: nextPassword,
    });
    setPending(false);
    if (signInError) {
      setError(signInError.message);
      return;
    }
    router.push("/ask");
    router.refresh();
  }

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    await signIn();
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_0.9fr]">
      <form onSubmit={onSubmit} className="panel p-6">
        <h1 className="text-2xl font-semibold">Sign in to Helix</h1>
        <p className="mt-2 text-sm muted">Use a demo account to walk judges through the product.</p>
        <label className="mt-6 block text-sm">
          Email
          <input
            className="mt-2 w-full rounded-xl border border-white/10 bg-black/20 px-3 py-3"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
        </label>
        <label className="mt-4 block text-sm">
          Password
          <input
            type="password"
            className="mt-2 w-full rounded-xl border border-white/10 bg-black/20 px-3 py-3"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
        </label>
        {error ? <p className="mt-3 text-sm text-red-300">{error}</p> : null}
        <button
          disabled={pending}
          className="mt-6 w-full rounded-xl bg-[#3ee0c4] py-3 font-medium text-[#07111f] disabled:opacity-60"
        >
          {pending ? "Signing in..." : "Sign in"}
        </button>
      </form>

      <div className="space-y-3">
        {DEMOS.map((demo) => (
          <button
            key={demo.email}
            type="button"
            onClick={() => {
              setEmail(demo.email);
              void signIn(demo.email, "HelixDemo#2026");
            }}
            className="panel w-full p-4 text-left"
          >
            <p className="font-medium">{demo.label}</p>
            <p className="mt-1 text-sm muted">{demo.hint}</p>
            <p className="mt-2 text-xs text-[#7aa2ff]">{demo.email}</p>
          </button>
        ))}
      </div>
    </div>
  );
}
