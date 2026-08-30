import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth";
import { cancelBooking } from "@/lib/booking/cancel";
import { jsonError } from "@/lib/http";
import { isAdmin } from "@/lib/auth";

export async function POST(
  req: Request,
  ctx: { params: Promise<{ id: string }> },
) {
  try {
    const user = await requireUser();
    const { id } = await ctx.params;
    const result = await cancelBooking({
      bookingId: id,
      actorId: user.id,
      isAdmin: isAdmin(user),
    });
    return NextResponse.json(result);
  } catch (error) {
    return jsonError(error);
  }
}
