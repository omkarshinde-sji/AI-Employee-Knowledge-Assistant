import { createClient } from "@/lib/supabase/server";

export async function invokeUserFunction(name: string, init: RequestInit) {
  const supabase = await createClient();
  const { data: claimsData } = await supabase.auth.getClaims();
  if (!claimsData?.claims?.sub) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { data: sessionData } = await supabase.auth.getSession();
  const accessToken = sessionData.session?.access_token;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!accessToken || !url || !key) {
    return Response.json({ error: "Missing session or Supabase env" }, { status: 401 });
  }

  return fetch(`${url}/functions/v1/${name}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${accessToken}`,
      apikey: key,
      ...(init.headers ?? {}),
    },
  });
}
