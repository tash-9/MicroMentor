import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { formatMoney } from "@/lib/money";
import { Badge } from "@/components/ui/badge";
import { RefundPaymentButton } from "@/components/admin/refund-payment-button";

export default async function AdminPaymentsPage() {
  await requireAdmin();
  const payments = await prisma.payment.findMany({
    orderBy: { createdAt: "desc" },
    take: 100,
    include: {
      booking: {
        select: {
          id: true,
          customer: { select: { email: true } },
          expert: { select: { username: true } },
        },
      },
    },
  });

  return (
    <div>
      <h2 className="font-display text-xl text-ink">Payments</h2>
      <ul className="mt-4 space-y-3">
        {payments.map((p) => (
          <li key={p.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-card px-4 py-3 text-sm">
            <div>
              <p className="font-medium text-ink">{formatMoney(p.amountMinor, p.currency)}</p>
              <p className="text-muted">
                {p.booking.customer.email} → @{p.booking.expert.username}
              </p>
              <div className="mt-1">
                <Badge>{p.status}</Badge>
              </div>
            </div>
            {p.status === "PAID" || p.status === "PARTIALLY_REFUNDED" ? (
              <RefundPaymentButton paymentId={p.id} />
            ) : null}
          </li>
        ))}
      </ul>
    </div>
  );
}
