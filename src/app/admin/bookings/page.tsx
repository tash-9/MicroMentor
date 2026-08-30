import { format } from "date-fns";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { formatMoney } from "@/lib/money";
import { Badge } from "@/components/ui/badge";

export default async function AdminBookingsPage() {
  await requireAdmin();
  const bookings = await prisma.booking.findMany({
    orderBy: { createdAt: "desc" },
    take: 100,
    include: {
      customer: { select: { email: true, name: true } },
      expert: { select: { username: true } },
      sessionType: { select: { title: true } },
    },
  });

  return (
    <div>
      <h2 className="font-display text-xl text-ink">Bookings</h2>
      <div className="mt-4 overflow-x-auto rounded-2xl border border-line">
        <table className="min-w-full text-left text-sm">
          <thead className="bg-slate-50 text-muted">
            <tr>
              <th className="px-3 py-2">When</th>
              <th className="px-3 py-2">Customer</th>
              <th className="px-3 py-2">Expert</th>
              <th className="px-3 py-2">Amount</th>
              <th className="px-3 py-2">Status</th>
            </tr>
          </thead>
          <tbody>
            {bookings.map((b) => (
              <tr key={b.id} className="border-t border-line">
                <td className="px-3 py-2">{format(b.startAt, "PP p")}</td>
                <td className="px-3 py-2">{b.customer.name ?? b.customer.email}</td>
                <td className="px-3 py-2">@{b.expert.username}</td>
                <td className="px-3 py-2">{formatMoney(b.amountMinor, b.currency)}</td>
                <td className="px-3 py-2">
                  <Badge>{b.status}</Badge>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
