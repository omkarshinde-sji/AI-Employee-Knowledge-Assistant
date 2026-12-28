import Link from "next/link";
import {
  BookOpen,
  Cable,
  Compass,
  LayoutDashboard,
  MessageSquare,
  Upload,
} from "lucide-react";
import type { Profile } from "@/lib/types";

const NAV = [
  { href: "/ask", label: "Ask", icon: MessageSquare },
  { href: "/knowledge", label: "Knowledge", icon: BookOpen },
  { href: "/connectors", label: "Connectors", icon: Cable },
  { href: "/onboarding", label: "Onboarding", icon: Compass },
  { href: "/capture", label: "Capture", icon: Upload },
  { href: "/insights", label: "Insights", icon: LayoutDashboard },
];

export function AppShell({
  profile,
  children,
}: {
  profile: Profile;
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[260px_1fr]">
      <aside className="border-b border-white/10 bg-[#081422]/90 p-5 lg:border-b-0 lg:border-r">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#3ee0c4] font-semibold text-[#07111f]">
            H
          </div>
          <div>
            <p className="font-medium">Helix</p>
            <p className="text-xs muted">Northstar knowledge</p>
          </div>
        </div>
        <nav className="mt-8 grid gap-1">
          {NAV.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className="flex items-center gap-3 rounded-xl px-3 py-2 text-sm hover:bg-white/5"
              >
                <Icon size={16} />
                {item.label}
              </Link>
            );
          })}
        </nav>
        <div className="mt-8 rounded-2xl border border-white/10 p-4">
          <p className="text-sm font-medium">{profile.full_name}</p>
          <p className="mt-1 text-xs muted">{profile.title}</p>
          <p className="mt-2 text-xs uppercase tracking-[0.16em] text-[#3ee0c4]">
            {profile.department} · {profile.role}
          </p>
          <form action="/auth/signout" method="post" className="mt-4">
            <button className="text-xs muted hover:text-white">Sign out</button>
          </form>
        </div>
      </aside>
      <div className="min-w-0 p-5 lg:p-8">{children}</div>
    </div>
  );
}
