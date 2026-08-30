import { NextResponse } from "next/server";
import { UserRole } from "@prisma/client";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { jsonError } from "@/lib/http";
import { createAccountOnboardingLink, createConnectedAccount } from "@/lib/stripe/connect";
import { trackEvent } from "@/lib/analytics";

export async function POST() {
  try {
    const user = await requireUser();
    const expert = await prisma.expertProfile.findUnique({ where: { userId: user.id } });
    if (!expert) {
      return NextResponse.json({ error: "Create an expert profile first" }, { status: 422 });
    }

    let accountId = expert.stripeAccountId;
    if (!accountId) {
      const account = await createConnectedAccount({
        email: user.email,
        displayName: user.name ?? expert.username,
      });
      accountId = account.id;
      await prisma.expertProfile.update({
        where: { id: expert.id },
        data: { stripeAccountId: accountId },
      });
      if (user.role === UserRole.CUSTOMER) {
        await prisma.user.update({ where: { id: user.id }, data: { role: UserRole.EXPERT } });
      }
    }

    const link = await createAccountOnboardingLink(accountId);
    trackEvent(user.id, "expert_onboarding_started");
    return NextResponse.json({ url: link.url });
  } catch (error) {
    return jsonError(error);
  }
}
