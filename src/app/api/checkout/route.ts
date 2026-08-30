import { z } from "zod";
import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth";
import { createPendingBooking } from "@/lib/booking/engine";
import { createBookingCheckoutSession } from "@/lib/stripe/checkout";
import { prisma } from "@/lib/db";
import { jsonError } from "@/lib/http";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { trackEvent } from "@/lib/analytics";

const schema = z.object({
  expertUsername: z.string().min(1),
  sessionTypeId: z.string().min(1),
  startAt: z.string().datetime(),
});

export async function POST(req: Request) {
  try {
    const user = await requireUser();
    if (!rateLimit(`checkout:${user.id}:${clientIp(req.headers)}`, 10, 60_000)) {
      return NextResponse.json({ error: "Too many requests" }, { status: 429 });
    }
    const body = schema.parse(await req.json());
    const { booking, expert, sessionType } = await createPendingBooking({
      customer: user,
      expertUsername: body.expertUsername,
      sessionTypeId: body.sessionTypeId,
      startAtIso: body.startAt,
    });

    if (!expert.stripeAccountId) {
      return NextResponse.json({ error: "Expert payouts are not ready" }, { status: 422 });
    }

    trackEvent(user.id, "booking_started", { duration: sessionType.durationMinutes });

    const session = await createBookingCheckoutSession({
      bookingId: booking.id,
      customerEmail: user.email,
      title: `${sessionType.title} with ${expert.username}`,
      amountMinor: booking.amountMinor,
      currency: booking.currency,
      platformFeeMinor: booking.platformFeeMinor,
      destinationAccountId: expert.stripeAccountId,
    });

    await prisma.booking.update({
      where: { id: booking.id },
      data: { stripeCheckoutId: session.id },
    });
    await prisma.payment.create({
      data: {
        bookingId: booking.id,
        stripeCheckoutId: session.id,
        amountMinor: booking.amountMinor,
        platformFeeMinor: booking.platformFeeMinor,
        currency: booking.currency,
      },
    });

    trackEvent(user.id, "checkout_started", { booking: booking.id });
    return NextResponse.json({ url: session.url, bookingId: booking.id });
  } catch (error) {
    return jsonError(error);
  }
}
