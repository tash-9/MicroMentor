import { z } from "zod";
import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { jsonError } from "@/lib/http";
import { getStripe } from "@/lib/stripe/client";
import { clientIp, rateLimit } from "@/lib/rate-limit";

const schema = z.object({
  amountMinor: z.number().int().positive().optional(),
  refuse: z.boolean().optional(),
});

export async function POST(req: Request, ctx: { params: Promise<{ id: string }> }) {
  try {
    const admin = await requireAdmin();
    if (!rateLimit(`admin-refund:${admin.id}:${clientIp(req.headers)}`, 20, 60_000)) {
      return NextResponse.json({ error: "Too many requests" }, { status: 429 });
    }
    const { id } = await ctx.params;
    const body = schema.parse(await req.json());
    if (body.refuse) {
      await prisma.auditLog.create({
        data: {
          actorId: admin.id,
          action: "refund.refused",
          entity: "Payment",
          entityId: id,
        },
      });
      return NextResponse.json({ ok: true, refused: true });
    }

    const payment = await prisma.payment.findUnique({ where: { id } });
    if (!payment?.stripePaymentIntentId) {
      return NextResponse.json({ error: "Payment cannot be refunded" }, { status: 422 });
    }
    const stripe = getStripe();
    await stripe.refunds.create({
      payment_intent: payment.stripePaymentIntentId,
      amount: body.amountMinor ?? payment.amountMinor,
      reverse_transfer: true,
      refund_application_fee: true,
    });
    await prisma.auditLog.create({
      data: {
        actorId: admin.id,
        action: "refund.initiated",
        entity: "Payment",
        entityId: payment.id,
      },
    });
    return NextResponse.json({ ok: true });
  } catch (error) {
    return jsonError(error);
  }
}
