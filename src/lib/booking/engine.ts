import { BookingStatus, ExpertStatus, type User } from "@prisma/client";
import { prisma } from "@/lib/db";
import { badRequest, conflict, forbidden, notFound, unprocessable } from "@/lib/errors";
import { calculatePlatformFee } from "@/lib/money";
import { PLATFORM_FEE_BPS } from "@/lib/config/platform";
import { generateSlots, isWithinWindows } from "@/lib/availability/slots";
import { hasOverlappingInterval } from "@/lib/booking/overlap";
import { isAllowedDuration } from "@/lib/sessions/durations";
import { meetingProvider } from "@/lib/meeting";
import { Prisma } from "@prisma/client";

const ACTIVE_HOLD: BookingStatus[] = [BookingStatus.PENDING_PAYMENT, BookingStatus.CONFIRMED];

export async function createPendingBooking(input: {
  customer: User;
  expertUsername: string;
  sessionTypeId: string;
  startAtIso: string;
}) {
  const startAt = new Date(input.startAtIso);
  if (Number.isNaN(startAt.getTime())) {
    throw badRequest("Invalid start time");
  }
  if (startAt.getTime() <= Date.now()) {
    throw badRequest("That time is in the past");
  }

  try {
    return await prisma.$transaction(
      async (tx) => {
        const expert = await tx.expertProfile.findUnique({
          where: { username: input.expertUsername },
          include: {
            user: true,
            sessionTypes: true,
            availability: true,
            timeOff: true,
          },
        });
        if (!expert) throw notFound("Expert not found");

        await tx.$executeRaw`SELECT id FROM "ExpertProfile" WHERE id = ${expert.id} FOR UPDATE`;

        if (expert.userId === input.customer.id) {
          throw forbidden("You cannot book your own profile");
        }
        if (expert.status !== ExpertStatus.ACTIVE || !expert.acceptingBookings) {
          throw unprocessable("This expert is not accepting bookings");
        }
        if (!expert.stripeAccountId || !expert.stripePayoutsReady || !expert.stripeOnboardingDone) {
          throw unprocessable("This expert cannot receive paid bookings yet");
        }

        const sessionType = expert.sessionTypes.find((s) => s.id === input.sessionTypeId);
        if (!sessionType || sessionType.expertProfileId !== expert.id) {
          throw notFound("Session type not found");
        }
        if (!sessionType.active) {
          throw unprocessable("That session type is inactive");
        }
        if (!isAllowedDuration(sessionType.durationMinutes)) {
          throw unprocessable("Invalid session duration");
        }

        const endAt = new Date(startAt.getTime() + sessionType.durationMinutes * 60_000);
        const windows = expert.availability.map((w) => ({
          weekday: w.weekday,
          startMinutes: w.startMinutes,
          endMinutes: w.endMinutes,
          timezone: w.timezone,
        }));

        if (!isWithinWindows(startAt, sessionType.durationMinutes, windows, expert.timezone)) {
          throw badRequest("Requested time is outside the expert's availability");
        }

        const overlapping = await tx.booking.findMany({
          where: {
            expertProfileId: expert.id,
            status: { in: ACTIVE_HOLD },
            startAt: { lt: endAt },
            endAt: { gt: startAt },
          },
          select: { startAt: true, endAt: true },
        });

        const timeOff = expert.timeOff.map((t) => ({ startAt: t.startAt, endAt: t.endAt }));
        if (
          hasOverlappingInterval({ startAt, endAt }, overlapping) ||
          hasOverlappingInterval({ startAt, endAt }, timeOff)
        ) {
          throw conflict("That time slot is no longer available", "SLOT_TAKEN");
        }

        const { platformFeeMinor, expertAmountMinor } = calculatePlatformFee(
          sessionType.priceMinor,
          PLATFORM_FEE_BPS,
        );

        const booking = await tx.booking.create({
          data: {
            customerId: input.customer.id,
            expertProfileId: expert.id,
            sessionTypeId: sessionType.id,
            status: BookingStatus.PENDING_PAYMENT,
            startAt,
            endAt,
            durationMinutes: sessionType.durationMinutes,
            amountMinor: sessionType.priceMinor,
            platformFeeMinor,
            expertAmountMinor,
            currency: sessionType.currency,
          },
        });

        return { booking, expert, sessionType };
      },
      { isolationLevel: Prisma.TransactionIsolationLevel.Serializable },
    );
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2034") {
      throw conflict("That time slot is no longer available", "SLOT_TAKEN");
    }
    throw error;
  }
}

export async function listExpertSlots(username: string, sessionTypeId: string, days = 14) {
  const expert = await prisma.expertProfile.findUnique({
    where: { username },
    include: {
      sessionTypes: true,
      availability: true,
      timeOff: true,
      bookings: {
        where: { status: { in: ACTIVE_HOLD } },
        select: { startAt: true, endAt: true },
      },
    },
  });
  if (!expert || expert.status !== ExpertStatus.ACTIVE) {
    throw notFound("Expert not found");
  }
  const sessionType = expert.sessionTypes.find((s) => s.id === sessionTypeId && s.active);
  if (!sessionType) throw notFound("Session type not found");

  return generateSlots({
    windows: expert.availability,
    durationMinutes: sessionType.durationMinutes,
    from: new Date(),
    days,
    timeZone: expert.timezone,
    existing: expert.bookings,
    timeOff: expert.timeOff,
  });
}

export async function attachMeetingLink(bookingId: string) {
  const booking = await prisma.booking.findUnique({
    where: { id: bookingId },
    include: { expert: true, sessionType: true },
  });
  if (!booking) return;
  const meeting = await meetingProvider.createMeeting({
    title: booking.sessionType.title,
    startAt: booking.startAt,
    endAt: booking.endAt,
    fallbackUrl: booking.expert.meetingUrl,
  });
  if (meeting.url) {
    await prisma.booking.update({
      where: { id: bookingId },
      data: { meetingUrl: meeting.url },
    });
  }
}
