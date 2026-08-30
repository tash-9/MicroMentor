import { z } from "zod";
import { NextResponse } from "next/server";
import { listExpertSlots } from "@/lib/booking/engine";
import { jsonError } from "@/lib/http";

const schema = z.object({
  sessionTypeId: z.string().min(1),
  days: z.coerce.number().int().min(1).max(28).optional(),
});

export async function GET(req: Request, ctx: { params: Promise<{ username: string }> }) {
  try {
    const { username } = await ctx.params;
    const url = new URL(req.url);
    const parsed = schema.parse({
      sessionTypeId: url.searchParams.get("sessionTypeId") ?? "",
      days: url.searchParams.get("days") ?? undefined,
    });
    const slots = await listExpertSlots(username, parsed.sessionTypeId, parsed.days);
    return NextResponse.json({
      slots: slots.map((s) => ({ startAt: s.startAt.toISOString(), endAt: s.endAt.toISOString() })),
    });
  } catch (error) {
    return jsonError(error);
  }
}
