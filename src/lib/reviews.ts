import { BookingStatus } from "@prisma/client";
import { prisma } from "@/lib/db";
import { badRequest, forbidden, notFound } from "@/lib/errors";

export async function createReview(input: {
  customerId: string;
  bookingId: string;
  rating: number;
  comment?: string;
}) {
  if (!Number.isInteger(input.rating) || input.rating < 1 || input.rating > 5) {
    throw badRequest("Rating must be an integer from 1 to 5");
  }

  const booking = await prisma.booking.findUnique({
    where: { id: input.bookingId },
    include: { expert: true, review: true },
  });
  if (!booking) throw notFound("Booking not found");
  if (booking.customerId !== input.customerId) {
    throw forbidden("You can only review your own completed sessions");
  }
  if (booking.expert.userId === input.customerId) {
    throw forbidden("You cannot review yourself");
  }
  if (booking.status !== BookingStatus.COMPLETED) {
    throw forbidden("You can only review completed sessions");
  }
  if (booking.review) {
    throw badRequest("This session already has a review");
  }

  const review = await prisma.$transaction(async (tx) => {
    const created = await tx.review.create({
      data: {
        bookingId: booking.id,
        customerId: input.customerId,
        expertProfileId: booking.expertProfileId,
        rating: input.rating,
        comment: input.comment?.slice(0, 2000),
      },
    });

    const agg = await tx.review.aggregate({
      where: { expertProfileId: booking.expertProfileId, hidden: false },
      _avg: { rating: true },
      _count: { _all: true },
    });

    await tx.expertProfile.update({
      where: { id: booking.expertProfileId },
      data: {
        averageRating: Math.round((agg._avg.rating ?? 0) * 10),
        reviewCount: agg._count._all,
      },
    });

    return created;
  });

  return review;
}
