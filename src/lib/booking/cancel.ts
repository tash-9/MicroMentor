import { BookingStatus, PaymentStatus } from "@prisma/client";
import { getStripe } from "@/lib/stripe/client";
import { prisma } from "@/lib/db";
import { evaluateCancellation, refundAmountMinor } from "@/lib/config/cancellation";
import { assertTransition } from "@/lib/booking/transitions";
import { forbidden, notFound, unprocessable } from "@/lib/errors";
import { sendBookingCancelled } from "@/lib/email";

export async function cancelBooking(input: {
  bookingId: string;
  actorId: string;
  isAdmin?: boolean;
}) {
  const booking = await prisma.booking.findUnique({
    where: { id: input.bookingId },
    include: {
      customer: true,
      expert: { include: { user: true } },
      payment: true,
    },
  });
  if (!booking) throw notFound("Booking not found");

  const isOwner = booking.customerId === input.actorId;
  const isExpert = booking.expert.userId === input.actorId;
  if (!isOwner && !isExpert && !input.isAdmin) {
    throw forbidden("You cannot cancel this booking");
  }

  if (booking.status !== BookingStatus.CONFIRMED && booking.status !== BookingStatus.PENDING_PAYMENT) {
    throw unprocessable("This booking cannot be cancelled");
  }

  const { refundBps } = evaluateCancellation(booking.startAt);
  const refundMinor =
    booking.status === BookingStatus.PENDING_PAYMENT
      ? 0
      : refundAmountMinor(booking.amountMinor, refundBps);

  if (booking.status === BookingStatus.PENDING_PAYMENT) {
    assertTransition(booking.status, BookingStatus.CANCELLED);
    await prisma.booking.update({
      where: { id: booking.id },
      data: {
        status: BookingStatus.CANCELLED,
        cancelledAt: new Date(),
        cancellationReason: "user_cancelled",
      },
    });
    return { refundMinor: 0 };
  }

  assertTransition(booking.status, refundMinor > 0 ? BookingStatus.CANCELLED : BookingStatus.CANCELLED);

  if (refundMinor > 0 && booking.payment?.stripePaymentIntentId) {
    const stripe = getStripe();
    await stripe.refunds.create({
      payment_intent: booking.payment.stripePaymentIntentId,
      amount: refundMinor,
      reverse_transfer: true,
      refund_application_fee: true,
    });
  }

  await prisma.booking.update({
    where: { id: booking.id },
    data: {
      status: refundMinor >= booking.amountMinor ? BookingStatus.REFUNDED : BookingStatus.CANCELLED,
      cancelledAt: new Date(),
      cancellationReason: "user_cancelled",
    },
  });

  if (booking.payment && refundMinor > 0) {
    await prisma.payment.update({
      where: { id: booking.payment.id },
      data: {
        refundedMinor: refundMinor,
        status:
          refundMinor >= booking.amountMinor
            ? PaymentStatus.REFUNDED
            : PaymentStatus.PARTIALLY_REFUNDED,
      },
    });
  }

  await sendBookingCancelled({ to: booking.customer.email, bookingId: booking.id, role: "customer" });
  await sendBookingCancelled({ to: booking.expert.user.email, bookingId: booking.id, role: "expert" });

  return { refundMinor };
}
