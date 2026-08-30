import { z } from "zod";
import { NextResponse } from "next/server";
import { ExpertStatus } from "@prisma/client";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { jsonError } from "@/lib/http";
import { clientIp, rateLimit } from "@/lib/rate-limit";

const schema = z.object({
  status: z.nativeEnum(ExpertStatus),
});

export async function POST(req: Request, ctx: { params: Promise<{ id: string }> }) {
  try {
    const admin = await requireAdmin();
    if (!rateLimit(`admin:${admin.id}:${clientIp(req.headers)}`, 30, 60_000)) {
      return NextResponse.json({ error: "Too many requests" }, { status: 429 });
    }
    const { id } = await ctx.params;
    const body = schema.parse(await req.json());
    const expert = await prisma.expertProfile.update({
      where: { id },
      data: {
        status: body.status,
        acceptingBookings: body.status === ExpertStatus.ACTIVE,
      },
    });
    await prisma.auditLog.create({
      data: {
        actorId: admin.id,
        action: "expert.status",
        entity: "ExpertProfile",
        entityId: expert.id,
        metadata: { status: body.status },
      },
    });
    return NextResponse.json({ ok: true });
  } catch (error) {
    return jsonError(error);
  }
}
