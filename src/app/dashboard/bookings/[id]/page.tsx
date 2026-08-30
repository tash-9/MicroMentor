import Link from "next/link";
import { notFound } from "next/navigation";
import { format } from "date-fns";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { formatMoney } from "@/lib/money";
import { Badge } from "@/components/ui/badge";
import { CancelBookingButton } from "@/components/booking/cancel-booking-button";
import { ReviewForm } from "@/components/booking/review-form";

type Params = Promise<{ id: string }>;

export default async function BookingDetailPage({ params }: { params: Params }) {
  const user = await requireUser();
  const { id } = await params;
  const booking = await prisma.booking.findUnique({
    where: { id },
    include: {
      expert: { select: { username: true, user: { select: { name: true } } } },
      sessionType: true,
      payment: true,
      review: true,
    },
  });

  if (!booking || booking.customerId !== user.id) notFound();

  const canCancel = booking.status === "CONFIRMED" || booking.status === "PENDING_PAYMENT";
  const canReview = booking.status === "COMPLETED" && !booking.review;

  return (
    <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6">
      <Link href="/dashboard" className="text-sm text-accent hover:underline">
        ← Back to bookings
      </Link>
      <h1 className="mt-4 font-display text-3xl text-ink">{booking.sessionType.title}</h1>
      <p className="mt-1 text-muted">
        with {booking.expert.user.name ?? booking.expert.username} (@{booking.expert.username})
      </p>

      <dl className="mt-8 space-y-3 rounded-2xl border border-line bg-card p-5 text-sm">
        <div className="flex justify-between gap-4">
          <dt className="text-muted">Status</dt>
          <dd>
            <Badge>{booking.status.replaceAll("_", " ")}</Badge>
          </dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className="text-muted">When</dt>
          <dd className="text-right">{format(booking.startAt, "PPp")}</dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className="text-muted">Duration</dt>
          <dd>{booking.durationMinutes} min</dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className="text-muted">Amount</dt>
          <dd>{formatMoney(booking.amountMinor, booking.currency)}</dd>
        </div>
        {booking.meetingUrl ? (
          <div className="flex justify-between gap-4">
            <dt className="text-muted">Meeting</dt>
            <dd>
              <a href={booking.meetingUrl} className="font-medium text-accent hover:underline" target="_blank" rel="noreferrer">
                Join link
              </a>
            </dd>
          </div>
        ) : null}
      </dl>

      {canCancel ? (
        <div className="mt-6">
          <CancelBookingButton bookingId={booking.id} />
        </div>
      ) : null}

      {canReview ? (
        <div className="mt-8">
          <h2 className="font-display text-xl text-ink">Leave a review</h2>
          <div className="mt-3">
            <ReviewForm bookingId={booking.id} />
          </div>
        </div>
      ) : null}
    </div>
  );
}
