import { z } from "zod";
import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth";
import { createReview } from "@/lib/reviews";
import { jsonError } from "@/lib/http";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { trackEvent } from "@/lib/analytics";

const schema = z.object({
  bookingId: z.string().min(1),
  rating: z.number().int().min(1).max(5),
  comment: z.string().max(2000).optional(),
});

export async function POST(req: Request) {
  try {
    const user = await requireUser();
    if (!rateLimit(`review:${user.id}:${clientIp(req.headers)}`, 10, 60_000)) {
      return NextResponse.json({ error: "Too many requests" }, { status: 429 });
    }
    const body = schema.parse(await req.json());
    const review = await createReview({
      customerId: user.id,
      bookingId: body.bookingId,
      rating: body.rating,
      comment: body.comment,
    });
    trackEvent(user.id, "review_submitted", { rating: body.rating });
    return NextResponse.json({ id: review.id });
  } catch (error) {
    return jsonError(error);
  }
}
