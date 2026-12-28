import { invokeUserFunction } from "@/lib/functions";

export async function POST(request: Request) {
  const form = await request.formData();
  const response = await invokeUserFunction("ingest", {
    method: "POST",
    body: form,
  });
  const payload = await response.text();
  return new Response(payload, {
    status: response.status,
    headers: { "Content-Type": "application/json" },
  });
}
