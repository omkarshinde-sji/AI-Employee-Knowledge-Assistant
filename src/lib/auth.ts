import { redirect } from "next/navigation";
import { connection } from "next/server";
import { hasSupabasePublicEnv } from "@/lib/env";
import { createClient } from "@/lib/supabase/server";
import type { Profile } from "@/lib/types";

export async function getClaimsUser() {
  if (!hasSupabasePublicEnv()) return null;
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  return data?.claims ?? null;
}

export async function requireProfile() {
  if (!hasSupabasePublicEnv()) redirect("/setup");
  await connection();
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const userId = data?.claims?.sub;
  if (!userId) redirect("/login");

  const { data: profile, error } = await supabase
    .from("profiles")
    .select("id, email, full_name, title, department, role")
    .eq("id", userId)
    .maybeSingle();

  if (error || !profile) redirect("/login");
  return { supabase, profile: profile as Profile };
}
