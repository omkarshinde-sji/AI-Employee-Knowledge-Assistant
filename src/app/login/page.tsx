import { redirect } from "next/navigation";
import { LoginForm } from "@/components/login-form";
import { hasSupabasePublicEnv } from "@/lib/env";

export const instant = false;

export default function LoginPage() {
  if (!hasSupabasePublicEnv()) redirect("/setup");

  return (
    <main className="mx-auto flex min-h-screen max-w-5xl flex-col justify-center px-6 py-10">
      <p className="mb-6 text-sm uppercase tracking-[0.24em] text-[#3ee0c4]">Helix workspace</p>
      <LoginForm />
    </main>
  );
}
