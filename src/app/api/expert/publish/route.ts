import { NextResponse } from "next/server";
import { ExpertStatus, OnboardingStep } from "@prisma/client";
import { requireExpert } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { jsonError } from "@/lib/http";
import { badRequest, unprocessable } from "@/lib/errors";
import { trackEvent } from "@/lib/analytics";

export async function POST() {
  try {
    const user = await requireExpert();
    const expert = await prisma.expertProfile.findUnique({
      where: { userId: user.id },
      include: {
        skills: true,
        categories: true,
        sessionTypes: { where: { active: true } },
        availability: true,
      },
    });
    if (!expert) throw badRequest("Create an expert profile first");

    if (!expert.headline || !expert.biography) {
      throw unprocessable("Add a headline and biography before publishing");
    }
    if (!expert.skills.length) throw unprocessable("Add at least one skill");
    if (!expert.sessionTypes.length) throw unprocessable("Add at least one session type");
    if (!expert.availability.length) throw unprocessable("Add availability windows");
    if (!expert.stripePayoutsReady) {
      throw unprocessable("Complete Stripe payouts onboarding before publishing");
    }

    const updated = await prisma.expertProfile.update({
      where: { id: expert.id },
      data: {
        status: ExpertStatus.ACTIVE,
        onboardingStep: OnboardingStep.COMPLETE,
        acceptingBookings: true,
        publishedAt: expert.publishedAt ?? new Date(),
      },
    });

    trackEvent(user.id, "expert_onboarding_completed");
    return NextResponse.json({ expert: updated });
  } catch (error) {
    return jsonError(error);
  }
}
