import { requireProfile } from "@/lib/auth";

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const { supabase, profile } = await requireProfile();
  if (profile.role !== "admin") {
    return Response.json({ error: "Only admins can delete documents" }, { status: 403 });
  }

  const { id } = await context.params;
  const documentId = Number(id);
  if (!Number.isInteger(documentId) || documentId <= 0) {
    return Response.json({ error: "Invalid document id" }, { status: 400 });
  }

  const { error } = await supabase.from("documents").delete().eq("id", documentId);
  if (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }

  return Response.json({ ok: true });
}
