import { connection } from "next/server";
import { AppShell } from "@/components/app-shell";
import { requireProfile } from "@/lib/auth";

export const instant = false;

export default async function WorkspaceLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await connection();
  const { profile } = await requireProfile();
  return <AppShell profile={profile}>{children}</AppShell>;
}
