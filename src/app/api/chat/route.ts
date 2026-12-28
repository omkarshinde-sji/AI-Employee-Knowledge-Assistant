import { invokeUserFunction } from "@/lib/functions";

export async function POST(request: Request) {
  const body = await request.text();
  const response = await invokeUserFunction("chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body,
  });

  return new Response(response.body, {
    status: response.status,
    headers: {
      "Content-Type": response.headers.get("Content-Type") ?? "application/json",
      "Cache-Control": "no-cache",
    },
  });
}
