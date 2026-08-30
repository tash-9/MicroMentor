import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { formatMoney } from "@/lib/money";

export default async function AdminReportsPage() {
  await requireAdmin();
  const since = new Date();
  since.setDate(since.getDate() - 30);

  const [bookings30, revenue30, newExperts30, audit] = await Promise.all([
    prisma.booking.count({ where: { createdAt: { gte: since } } }),
    prisma.payment.aggregate({
      where: { status: "PAID", createdAt: { gte: since } },
      _sum: { amountMinor: true, platformFeeMinor: true },
    }),
    prisma.expertProfile.count({ where: { createdAt: { gte: since } } }),
    prisma.auditLog.findMany({ orderBy: { createdAt: "desc" }, take: 30 }),
  ]);

  return (
    <div className="space-y-8">
      <h2 className="font-display text-xl text-ink">Reports (30 days)</h2>
      <div className="grid gap-4 sm:grid-cols-3">
        <Metric label="Bookings created" value={String(bookings30)} />
        <Metric label="Gross paid" value={formatMoney(revenue30._sum.amountMinor ?? 0, "usd")} />
        <Metric label="Platform fees" value={formatMoney(revenue30._sum.platformFeeMinor ?? 0, "usd")} />
        <Metric label="New experts" value={String(newExperts30)} />
      </div>

      <section>
        <h3 className="font-medium text-ink">Recent audit log</h3>
        <ul className="mt-3 space-y-2 text-sm">
          {audit.map((a) => (
            <li key={a.id} className="rounded-xl border border-line px-3 py-2">
              <span className="font-medium">{a.action}</span> · {a.entity} {a.entityId.slice(0, 8)}…
              <span className="ml-2 text-muted">{a.createdAt.toISOString()}</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-line bg-card p-4">
      <p className="text-xs uppercase tracking-wide text-muted">{label}</p>
      <p className="mt-2 font-display text-2xl text-ink">{value}</p>
    </div>
  );
}
