import Link from "next/link";
import { format } from "date-fns";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { formatMoney } from "@/lib/money";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";

export default async function CustomerDashboardPage() {
  const user = await requireUser();
  const bookings = await prisma.booking.findMany({
    where: { customerId: user.id },
    orderBy: { startAt: "desc" },
    take: 40,
    include: {
      expert: { select: { username: true, user: { select: { name: true } } } },
      sessionType: { select: { title: true } },
      review: { select: { id: true } },
    },
  });

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl text-ink">Your bookings</h1>
          <p className="mt-1 text-muted">Upcoming and past sessions.</p>
        </div>
        <Link href="/explore" className="text-sm font-medium text-accent hover:underline">
          Find an expert
        </Link>
      </div>

      {bookings.length === 0 ? (
        <EmptyState
          className="mt-8"
          title="No bookings yet"
          description="Browse experts and book a short session when you need advice."
          action={
            <Link href="/explore" className="rounded-xl bg-accent px-4 py-2 text-sm font-medium text-white">
              Explore experts
            </Link>
          }
        />
      ) : (
        <ul className="mt-8 space-y-3">
          {bookings.map((b) => (
            <li key={b.id}>
              <Link
                href={`/dashboard/bookings/${b.id}`}
                className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-card px-4 py-4 hover:border-teal-300"
              >
                <div>
                  <p className="font-medium text-ink">
                    {b.sessionType.title} with {b.expert.user.name ?? b.expert.username}
                  </p>
                  <p className="mt-1 text-sm text-muted">{format(b.startAt, "PPp")}</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-sm">{formatMoney(b.amountMinor, b.currency)}</span>
                  <Badge tone={statusTone(b.status)}>{b.status.replaceAll("_", " ")}</Badge>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function statusTone(status: string): "default" | "accent" | "success" | "warning" | "danger" {
  if (status === "CONFIRMED" || status === "COMPLETED") return "success";
  if (status === "PENDING_PAYMENT") return "warning";
  if (status === "CANCELLED" || status === "REFUNDED" || status === "PAYMENT_FAILED") return "danger";
  return "default";
}
