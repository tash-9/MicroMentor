import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/db";

export default async function AdminHomePage() {
  await requireAdmin();
  const [users, experts, bookings, payments, pendingExperts] = await Promise.all([
    prisma.user.count(),
    prisma.expertProfile.count(),
    prisma.booking.count(),
    prisma.payment.count({ where: { status: "PAID" } }),
    prisma.expertProfile.count({ where: { status: "PENDING_REVIEW" } }),
  ]);

  const cards = [
    { label: "Users", value: users },
    { label: "Experts", value: experts },
    { label: "Pending review", value: pendingExperts },
    { label: "Bookings", value: bookings },
    { label: "Paid payments", value: payments },
  ];

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {cards.map((c) => (
        <div key={c.label} className="rounded-2xl border border-line bg-card p-5">
          <p className="text-xs font-medium uppercase tracking-wide text-muted">{c.label}</p>
          <p className="mt-2 font-display text-3xl text-ink">{c.value}</p>
        </div>
      ))}
    </div>
  );
}
