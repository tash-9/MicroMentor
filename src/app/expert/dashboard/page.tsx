import Link from "next/link";
import { format } from "date-fns";
import { requireExpert } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { formatMoney } from "@/lib/money";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";

export default async function ExpertDashboardHome() {
  const user = await requireExpert();
  const expert = await prisma.expertProfile.findUnique({ where: { userId: user.id } });
  if (!expert) {
    return (
      <EmptyState
        title="No expert profile yet"
        description="Start onboarding to create your public profile."
        action={
          <Link href="/become-expert" className="rounded-xl bg-accent px-4 py-2 text-sm font-medium text-white">
            Become an expert
          </Link>
        }
      />
    );
  }

  const [upcoming, earnings] = await Promise.all([
    prisma.booking.findMany({
      where: {
        expertProfileId: expert.id,
        status: { in: ["CONFIRMED", "PENDING_PAYMENT"] },
        startAt: { gte: new Date() },
      },
      orderBy: { startAt: "asc" },
      take: 5,
      include: {
        customer: { select: { name: true, email: true } },
        sessionType: { select: { title: true } },
      },
    }),
    prisma.booking.aggregate({
      where: { expertProfileId: expert.id, status: { in: ["CONFIRMED", "COMPLETED"] } },
      _sum: { expertAmountMinor: true },
    }),
  ]);

  return (
    <div className="space-y-8">
      <div className="grid gap-4 sm:grid-cols-3">
        <Stat label="Status" value={expert.status.replaceAll("_", " ")} />
        <Stat label="Accepting bookings" value={expert.acceptingBookings ? "Yes" : "No"} />
        <Stat
          label="Earnings (booked)"
          value={formatMoney(earnings._sum.expertAmountMinor ?? 0, "usd")}
        />
      </div>

      <section>
        <h2 className="font-display text-xl text-ink">Upcoming</h2>
        {upcoming.length === 0 ? (
          <p className="mt-3 text-sm text-muted">No upcoming sessions.</p>
        ) : (
          <ul className="mt-4 space-y-2">
            {upcoming.map((b) => (
              <li key={b.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-line bg-card px-4 py-3 text-sm">
                <div>
                  <p className="font-medium text-ink">{b.sessionType.title}</p>
                  <p className="text-muted">
                    {b.customer.name ?? b.customer.email} · {format(b.startAt, "PPp")}
                  </p>
                </div>
                <Badge>{b.status.replaceAll("_", " ")}</Badge>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-line bg-card p-4">
      <p className="text-xs font-medium uppercase tracking-wide text-muted">{label}</p>
      <p className="mt-2 font-display text-xl text-ink">{value}</p>
    </div>
  );
}
