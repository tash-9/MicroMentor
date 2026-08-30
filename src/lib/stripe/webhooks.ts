import { BookingStatus, PaymentStatus, Prisma } from "@prisma/client";
import Stripe from "stripe";
import { prisma } from "@/lib/db";
import { assertTransition } from "@/lib/booking/transitions";
import { attachMeetingLink } from "@/lib/booking/engine";
import {
  sendBookingCancelled,
  sendCustomerBookingConfirmation,
  sendExpertBookingNotification,
  sendPaymentFailed,
} from "@/lib/email";
import { captureServerException } from "@/lib/observability/sentry";

async function claimEvent(event: Stripe.Event) {
  try {
    await prisma.webhookEvent.create({
      data: { eventId: event.id, type: event.type },
    });
    return true;
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return false;
    }
    throw error;
  }
}

function paymentStatusPaid(session: Stripe.Checkout.Session) {
  return session.payment_status === "paid";
}

async function fulfillCheckout(session: Stripe.Checkout.Session) {
  if (!paymentStatusPaid(session)) return;

  const bookingId = session.metadata?.bookingId ?? session.client_reference_id;
  if (!bookingId) return;

  const booking = await prisma.booking.findUnique({
    where: { id: bookingId },
    include: {
      customer: true,
      expert: { include: { user: true } },
      sessionType: true,
      payment: true,
    },
  });
  if (!booking) return;

  if (booking.status === BookingStatus.CONFIRMED) {
    return;
  }

  if (booking.status !== BookingStatus.PENDING_PAYMENT) {
    return;
  }

  assertTransition(booking.status, BookingStatus.CONFIRMED);

  const paymentIntentId =
    typeof session.payment_intent === "string"
      ? session.payment_intent
      : session.payment_intent?.id ?? null;

  await prisma.$transaction(async (tx) => {
    await tx.booking.update({
      where: { id: booking.id },
      data: {
        status: BookingStatus.CONFIRMED,
        stripeCheckoutId: session.id,
        confirmationEmailSent: true,
      },
    });

    await tx.payment.upsert({
      where: { bookingId: booking.id },
      create: {
        bookingId: booking.id,
        stripeCheckoutId: session.id,
        stripePaymentIntentId: paymentIntentId,
        amountMinor: booking.amountMinor,
        platformFeeMinor: booking.platformFeeMinor,
        currency: booking.currency,
        status: PaymentStatus.PAID,
      },
      update: {
        stripePaymentIntentId: paymentIntentId,
        status: PaymentStatus.PAID,
      },
    });
  });

  await attachMeetingLink(booking.id);

  const refreshed = await prisma.booking.findUnique({
    where: { id: booking.id },
    include: { customer: true, expert: { include: { user: true } } },
  });
  if (!refreshed) return;

  const startLabel = refreshed.startAt.toISOString();
  await sendCustomerBookingConfirmation({
    to: refreshed.customer.email,
    expertName: refreshed.expert.user.name ?? refreshed.expert.username,
    startLabel,
    durationMinutes: refreshed.durationMinutes,
    amountMinor: refreshed.amountMinor,
    currency: refreshed.currency,
    meetingUrl: refreshed.meetingUrl,
    bookingId: refreshed.id,
  });
  await sendExpertBookingNotification({
    to: refreshed.expert.user.email,
    customerName: refreshed.customer.name ?? "A customer",
    startLabel,
    durationMinutes: refreshed.durationMinutes,
    bookingId: refreshed.id,
  });
}

async function failCheckout(session: Stripe.Checkout.Session) {
  const bookingId = session.metadata?.bookingId ?? session.client_reference_id;
  if (!bookingId) return;
  const booking = await prisma.booking.findUnique({
    where: { id: bookingId },
    include: { customer: true },
  });
  if (!booking || booking.status !== BookingStatus.PENDING_PAYMENT) return;
  assertTransition(booking.status, BookingStatus.PAYMENT_FAILED);
  await prisma.booking.update({
    where: { id: booking.id },
    data: { status: BookingStatus.PAYMENT_FAILED },
  });
  await prisma.payment.upsert({
    where: { bookingId: booking.id },
    create: {
      bookingId: booking.id,
      stripeCheckoutId: session.id,
      amountMinor: booking.amountMinor,
      platformFeeMinor: booking.platformFeeMinor,
      currency: booking.currency,
      status: PaymentStatus.FAILED,
    },
    update: { status: PaymentStatus.FAILED },
  });
  await sendPaymentFailed({ to: booking.customer.email, bookingId: booking.id });
}

async function expireCheckout(session: Stripe.Checkout.Session) {
  const bookingId = session.metadata?.bookingId ?? session.client_reference_id;
  if (!bookingId) return;
  const booking = await prisma.booking.findUnique({ where: { id: bookingId } });
  if (!booking || booking.status !== BookingStatus.PENDING_PAYMENT) return;
  assertTransition(booking.status, BookingStatus.CANCELLED);
  await prisma.booking.update({
    where: { id: booking.id },
    data: { status: BookingStatus.CANCELLED, cancelledAt: new Date(), cancellationReason: "checkout_expired" },
  });
}

async function handleRefund(charge: Stripe.Charge) {
  const paymentIntentId = typeof charge.payment_intent === "string" ? charge.payment_intent : charge.payment_intent?.id;
  if (!paymentIntentId) return;
  const payment = await prisma.payment.findFirst({
    where: { stripePaymentIntentId: paymentIntentId },
    include: { booking: { include: { customer: true, expert: { include: { user: true } } } } },
  });
  if (!payment) return;

  const refunded = charge.amount_refunded ?? 0;
  const fully = refunded >= payment.amountMinor;
  await prisma.payment.update({
    where: { id: payment.id },
    data: {
      refundedMinor: refunded,
      status: fully ? PaymentStatus.REFUNDED : PaymentStatus.PARTIALLY_REFUNDED,
    },
  });
  if (fully && payment.booking.status !== BookingStatus.REFUNDED) {
    if (payment.booking.status === BookingStatus.CONFIRMED || payment.booking.status === BookingStatus.COMPLETED) {
      assertTransition(payment.booking.status, BookingStatus.REFUNDED);
    }
    await prisma.booking.update({
      where: { id: payment.bookingId },
      data: { status: BookingStatus.REFUNDED },
    });
    await sendBookingCancelled({
      to: payment.booking.customer.email,
      bookingId: payment.bookingId,
      role: "customer",
    });
    await sendBookingCancelled({
      to: payment.booking.expert.user.email,
      bookingId: payment.bookingId,
      role: "expert",
    });
  }
}

async function syncConnectedAccount(accountId: string) {
  const { getStripe } = await import("@/lib/stripe/client");
  const { isRecipientPayoutsReady } = await import("@/lib/stripe/connect");
  const stripe = getStripe();
  try {
    const account = await stripe.v2.core.accounts.retrieve(accountId);
    const ready = isRecipientPayoutsReady(account);
    await prisma.expertProfile.updateMany({
      where: { stripeAccountId: accountId },
      data: {
        stripePayoutsReady: ready,
        stripeOnboardingDone: ready,
      },
    });
  } catch (error) {
    captureServerException(error, { accountId });
  }
}

export async function handleStripeEvent(event: Stripe.Event) {
  const claimed = await claimEvent(event);
  if (!claimed) return { duplicate: true };

  switch (event.type) {
    case "checkout.session.completed":
    case "checkout.session.async_payment_succeeded":
      await fulfillCheckout(event.data.object as Stripe.Checkout.Session);
      break;
    case "checkout.session.async_payment_failed":
      await failCheckout(event.data.object as Stripe.Checkout.Session);
      break;
    case "checkout.session.expired":
      await expireCheckout(event.data.object as Stripe.Checkout.Session);
      break;
    case "charge.refunded":
      await handleRefund(event.data.object as Stripe.Charge);
      break;
    case "account.updated": {
      const obj = event.data.object as { id?: string };
      if (obj.id) await syncConnectedAccount(obj.id);
      break;
    }
    default: {
      // Accounts v2 capability changes may arrive as event types not yet in SDK unions.
      if ((event.type as string) === "v2.core.account.updated") {
        const obj = (event as Stripe.Event).data.object as { id?: string };
        if (obj.id) await syncConnectedAccount(obj.id);
      }
      break;
    }
  }

  return { duplicate: false };
}
