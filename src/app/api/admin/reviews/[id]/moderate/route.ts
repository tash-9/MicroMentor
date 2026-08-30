import { z } from "zod";
import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { jsonError } from "@/lib/http";

const schema = z.object({ hidden: z.boolean() });

export async function POST(req: Request, ctx: { params: Promise<{ id: string }> }) {
  try {
    await requireAdmin();
    const { id } = await ctx.params;
    const body = schema.parse(await req.json());
    await prisma.review.update({ where: { id }, data: { hidden: body.hidden } });
    return NextResponse.json({ ok: true });
  } catch (error) {
    return jsonError(error);
  }
}
