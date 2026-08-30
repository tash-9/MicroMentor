import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { getStripe } from "@/lib/stripe/client";
import { isRecipientPayoutsReady } from "@/lib/stripe/connect";
import { jsonError } from "@/lib/http";

export async function POST() {
  try {
    const user = await requireUser();
    const expert = await prisma.expertProfile.findUnique({ where: { userId: user.id } });
    if (!expert?.stripeAccountId) {
      return NextResponse.json({ error: "No connected account" }, { status: 422 });
    }
    const stripe = getStripe();
    const account = await stripe.v2.core.accounts.retrieve(expert.stripeAccountId);
    const ready = isRecipientPayoutsReady(account);
    await prisma.expertProfile.update({
      where: { id: expert.id },
      data: { stripePayoutsReady: ready, stripeOnboardingDone: ready },
    });
    return NextResponse.json({ ready });
  } catch (error) {
    return jsonError(error);
  }
}
