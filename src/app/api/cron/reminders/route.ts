import { NextResponse } from "next/server";
import { BookingStatus } from "@prisma/client";
import { prisma } from "@/lib/db";
import { sendReminder, sendReviewRequest } from "@/lib/email";
import { trackEvent } from "@/lib/analytics";

export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET;
  const auth = req.headers.get("authorization");
  if (!secret || auth !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const now = new Date();
  const in24h = new Date(now.getTime() + 24 * 60 * 60 * 1000);
  const in25h = new Date(now.getTime() + 25 * 60 * 60 * 1000);
  const in1h = new Date(now.getTime() + 60 * 60 * 1000);
  const in90m = new Date(now.getTime() + 90 * 60 * 1000);

  const upcoming24 = await prisma.booking.findMany({
    where: {
      status: BookingStatus.CONFIRMED,
      startAt: { gte: in24h, lt: in25h },
    },
    include: { customer: true, expert: { include: { user: true } } },
  });

  for (const booking of upcoming24) {
    const label = booking.startAt.toISOString();
    await sendReminder({
      to: booking.customer.email,
      bookingId: booking.id,
      kind: "24h",
      startLabel: label,
      meetingUrl: booking.meetingUrl,
    });
    await sendReminder({
      to: booking.expert.user.email,
      bookingId: `${booking.id}-expert`,
      kind: "24h",
      startLabel: label,
      meetingUrl: booking.meetingUrl,
    });
  }

  const upcoming1 = await prisma.booking.findMany({
    where: {
      status: BookingStatus.CONFIRMED,
      startAt: { gte: in1h, lt: in90m },
    },
    include: { customer: true, expert: { include: { user: true } } },
  });

  for (const booking of upcoming1) {
    const label = booking.startAt.toISOString();
    await sendReminder({
      to: booking.customer.email,
      bookingId: booking.id,
      kind: "1h",
      startLabel: label,
      meetingUrl: booking.meetingUrl,
    });
    await sendReminder({
      to: booking.expert.user.email,
      bookingId: `${booking.id}-expert`,
      kind: "1h",
      startLabel: label,
      meetingUrl: booking.meetingUrl,
    });
  }

  const due = await prisma.booking.findMany({
    where: { status: BookingStatus.CONFIRMED, endAt: { lt: now } },
    include: { customer: true, expert: { include: { user: true } } },
  });

  for (const booking of due) {
    await prisma.booking.update({
      where: { id: booking.id },
      data: { status: BookingStatus.COMPLETED, completedAt: now },
    });
    trackEvent(booking.customerId, "session_completed");
    await sendReviewRequest({
      to: booking.customer.email,
      bookingId: booking.id,
      expertName: booking.expert.user.name ?? booking.expert.username,
    });
  }

  const experts = await prisma.expertProfile.findMany({
    where: { stripeOnboardingDone: false, stripeAccountId: { not: null }, status: { not: "SUSPENDED" } },
    include: { user: true },
    take: 20,
  });
  const { sendStripeOnboardingReminder } = await import("@/lib/email");
  for (const expert of experts) {
    await sendStripeOnboardingReminder({ to: expert.user.email, userId: expert.userId });
  }

  return NextResponse.json({
    reminders24: upcoming24.length,
    reminders1h: upcoming1.length,
    completed: due.length,
  });
}
