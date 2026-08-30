import Link from "next/link";
import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import { UserRole } from "@prisma/client";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { cn } from "@/lib/cn";

const nav = [
  { href: "/expert/dashboard", label: "Overview" },
  { href: "/expert/dashboard/profile", label: "Profile" },
  { href: "/expert/dashboard/sessions", label: "Sessions" },
  { href: "/expert/dashboard/availability", label: "Availability" },
  { href: "/expert/dashboard/bookings", label: "Bookings" },
  { href: "/expert/dashboard/earnings", label: "Earnings" },
  { href: "/expert/dashboard/stripe", label: "Stripe" },
];

export default async function ExpertDashboardLayout({ children }: { children: ReactNode }) {
  const user = await requireUser();
  const expert = await prisma.expertProfile.findUnique({ where: { userId: user.id } });

  if (!expert && user.role !== UserRole.ADMIN) {
    redirect("/become-expert");
  }

  if (expert && user.role === UserRole.CUSTOMER) {
    await prisma.user.update({ where: { id: user.id }, data: { role: UserRole.EXPERT } });
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl text-ink sm:text-3xl">Expert dashboard</h1>
          <p className="mt-1 text-sm text-muted">
            {expert ? `@${expert.username} · ${expert.status.replaceAll("_", " ")}` : "Complete onboarding to go live"}
          </p>
        </div>
        {!expert ? (
          <Link href="/become-expert" className="text-sm font-medium text-accent hover:underline">
            Finish onboarding
          </Link>
        ) : null}
      </div>
      <div className="grid gap-8 lg:grid-cols-[200px_1fr]">
        <nav className="flex gap-2 overflow-x-auto lg:flex-col">
          {nav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium text-muted hover:bg-slate-100 hover:text-ink",
              )}
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <div>{children}</div>
      </div>
    </div>
  );
}
