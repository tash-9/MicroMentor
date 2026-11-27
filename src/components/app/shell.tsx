"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  FileText,
  FolderGit2,
  GitCompare,
  LayoutDashboard,
  LogOut,
  Map,
  Menu,
  Settings,
  UserRound,
  X,
} from "lucide-react";
import { useState, type ReactNode } from "react";
import { apiRequest } from "@/lib/api-client";
import { cn } from "@/lib/cn";

const NAV = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/profile", label: "My Profile", icon: UserRound },
  { href: "/resume", label: "Resume Analyzer", icon: FileText },
  { href: "/skill-analysis", label: "Skill Gaps", icon: GitCompare },
  { href: "/roadmap", label: "Career Roadmap", icon: Map },
  { href: "/projects", label: "Projects", icon: FolderGit2 },
  { href: "/settings", label: "Settings", icon: Settings },
];

const MOBILE = [
  NAV[0],
  NAV[3],
  NAV[4],
  NAV[5],
  NAV[1],
];

export function AppShell({
  user,
  children,
}: {
  user: { name: string; email: string };
  children: ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

  async function logout() {
    await apiRequest("/auth/logout", { method: "POST" });
    router.push("/");
    router.refresh();
  }

  const width = collapsed ? "md:w-[4.5rem]" : "md:w-64";
  const pad = collapsed ? "md:pl-[4.5rem]" : "md:pl-64";

  return (
    <div className="min-h-screen bg-background">
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-40 hidden flex-col border-r border-line bg-card md:flex",
          width,
        )}
      >
        <div className="flex h-16 items-center gap-2 px-4">
          <Link href="/dashboard" className="truncate font-display text-lg font-semibold text-ink">
            {collapsed ? "M" : "MicroMentor"}
          </Link>
          {!collapsed ? <span className="rounded-md bg-accent-soft px-1.5 py-0.5 text-[10px] font-semibold text-accent">AI</span> : null}
        </div>
        <nav className="flex-1 space-y-1 px-2" aria-label="Workspace">
          {NAV.map((item) => {
            const active = pathname === item.href;
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                title={item.label}
                className={cn(
                  "flex h-10 items-center gap-3 rounded-xl px-3 text-sm font-medium",
                  active ? "bg-accent-soft text-accent" : "text-slate-600 hover:bg-slate-50",
                )}
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden />
                {collapsed ? <span className="sr-only">{item.label}</span> : item.label}
              </Link>
            );
          })}
        </nav>
        <div className="space-y-2 border-t border-line p-3">
          {!collapsed ? <p className="truncate px-2 text-xs text-muted">{user.email}</p> : null}
          <button type="button" onClick={() => setCollapsed((value) => !value)} className="w-full rounded-xl px-3 py-2 text-left text-xs font-medium text-muted hover:bg-slate-50">
            {collapsed ? "»" : "Collapse"}
          </button>
          <button type="button" onClick={logout} className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-sm text-slate-600 hover:bg-slate-50">
            <LogOut className="h-4 w-4" aria-hidden />
            {collapsed ? <span className="sr-only">Sign out</span> : "Sign out"}
          </button>
        </div>
      </aside>

      <div className={cn("flex min-h-screen flex-col", pad)}>
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-line bg-card/90 px-4 backdrop-blur md:hidden">
          <Link href="/dashboard" className="font-display text-base font-semibold">
            MicroMentor AI
          </Link>
          <button type="button" aria-label={open ? "Close menu" : "Open menu"} onClick={() => setOpen((value) => !value)}>
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </header>
        {open ? (
          <nav className="border-b border-line bg-card px-3 py-2 md:hidden" aria-label="Mobile">
            {NAV.map((item) => (
              <Link key={item.href} href={item.href} onClick={() => setOpen(false)} className="block rounded-lg px-3 py-2 text-sm font-medium">
                {item.label}
              </Link>
            ))}
            <button type="button" onClick={logout} className="block w-full rounded-lg px-3 py-2 text-left text-sm">
              Sign out
            </button>
          </nav>
        ) : null}
        <div className="flex-1 pb-20 md:pb-0">{children}</div>
      </div>

      <nav className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t border-line bg-card md:hidden" aria-label="Primary">
        {MOBILE.map((item) => {
          const active = pathname === item.href;
          const Icon = item.icon;
          return (
            <Link key={item.href} href={item.href} className={cn("flex flex-col items-center gap-1 py-2 text-[10px] font-medium", active ? "text-accent" : "text-muted")}>
              <Icon className="h-4 w-4" aria-hidden />
              {item.label.split(" ")[0]}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
