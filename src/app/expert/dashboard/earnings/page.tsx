import { requireExpert } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { formatMoney } from "@/lib/money";
import { EmptyState } from "@/components/ui/empty-state";

export default async function ExpertEarningsPage() {
  const user = await requireExpert();
  const expert = await prisma.expertProfile.findUnique({ where: { userId: user.id } });
  if (!expert) {
    return <EmptyState title="No profile" description="Create an expert profile first." />;
  }

  const [agg, recent] = await Promise.all([
    prisma.booking.aggregate({
      where: { expertProfileId: expert.id, status: { in: ["CONFIRMED", "COMPLETED"] } },
      _sum: { expertAmountMinor: true, platformFeeMinor: true, amountMinor: true },
      _count: true,
    }),
    prisma.booking.findMany({
      where: { expertProfileId: expert.id, status: { in: ["CONFIRMED", "COMPLETED", "REFUNDED"] } },
      orderBy: { createdAt: "desc" },
      take: 20,
      select: {
        id: true,
        status: true,
        expertAmountMinor: true,
        amountMinor: true,
        currency: true,
        startAt: true,
      },
    }),
  ]);

  return (
    <div className="space-y-6">
      <h2 className="font-display text-xl text-ink">Earnings</h2>
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-line bg-card p-4">
          <p className="text-xs uppercase tracking-wide text-muted">Your share</p>
          <p className="mt-2 font-display text-2xl">{formatMoney(agg._sum.expertAmountMinor ?? 0, "usd")}</p>
        </div>
        <div className="rounded-2xl border border-line bg-card p-4">
          <p className="text-xs uppercase tracking-wide text-muted">Gross booked</p>
          <p className="mt-2 font-display text-2xl">{formatMoney(agg._sum.amountMinor ?? 0, "usd")}</p>
        </div>
        <div className="rounded-2xl border border-line bg-card p-4">
          <p className="text-xs uppercase tracking-wide text-muted">Sessions</p>
          <p className="mt-2 font-display text-2xl">{agg._count}</p>
        </div>
      </div>
      <ul className="space-y-2 text-sm">
        {recent.map((b) => (
          <li key={b.id} className="flex justify-between gap-3 rounded-xl border border-line px-4 py-3">
            <span className="text-muted">{b.startAt.toISOString().slice(0, 10)} · {b.status}</span>
            <span className="font-medium">{formatMoney(b.expertAmountMinor, b.currency)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
