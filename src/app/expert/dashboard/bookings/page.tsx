import { format } from "date-fns";
import { requireExpert } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { formatMoney } from "@/lib/money";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";

export default async function ExpertBookingsPage() {
  const user = await requireExpert();
  const expert = await prisma.expertProfile.findUnique({ where: { userId: user.id } });
  if (!expert) {
    return <EmptyState title="No profile" description="Create an expert profile first." />;
  }

  const bookings = await prisma.booking.findMany({
    where: { expertProfileId: expert.id },
    orderBy: { startAt: "desc" },
    take: 50,
    include: {
      customer: { select: { name: true, email: true } },
      sessionType: { select: { title: true } },
    },
  });

  if (!bookings.length) {
    return <EmptyState title="No bookings yet" description="When customers book you, sessions appear here." />;
  }

  return (
    <div>
      <h2 className="font-display text-xl text-ink">Bookings</h2>
      <ul className="mt-4 space-y-2">
        {bookings.map((b) => (
          <li key={b.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line bg-card px-4 py-3 text-sm">
            <div>
              <p className="font-medium text-ink">{b.sessionType.title}</p>
              <p className="text-muted">
                {b.customer.name ?? b.customer.email} · {format(b.startAt, "PPp")}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <span>{formatMoney(b.expertAmountMinor, b.currency)}</span>
              <Badge>{b.status.replaceAll("_", " ")}</Badge>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
