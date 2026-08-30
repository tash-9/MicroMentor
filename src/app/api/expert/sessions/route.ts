import { z } from "zod";
import { NextResponse } from "next/server";
import { OnboardingStep } from "@prisma/client";
import { requireExpert } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { jsonError } from "@/lib/http";
import { badRequest } from "@/lib/errors";
import { isAllowedDuration } from "@/lib/sessions/durations";

const sessionSchema = z.object({
  title: z.string().min(2).max(80),
  description: z.string().max(500).optional(),
  durationMinutes: z.number().int(),
  priceMinor: z.number().int().positive(),
  currency: z.string().length(3).default("usd"),
  active: z.boolean().optional(),
});

const schema = z.object({
  sessions: z.array(sessionSchema).min(1).max(6),
});

export async function PUT(req: Request) {
  try {
    const user = await requireExpert();
    const expert = await prisma.expertProfile.findUnique({ where: { userId: user.id } });
    if (!expert) throw badRequest("Create an expert profile first");

    const body = schema.parse(await req.json());
    for (const s of body.sessions) {
      if (!isAllowedDuration(s.durationMinutes)) {
        throw badRequest("Duration must be 15, 30, or 45 minutes");
      }
    }

    await prisma.$transaction(async (tx) => {
      await tx.sessionType.updateMany({
        where: { expertProfileId: expert.id },
        data: { active: false },
      });
      for (const s of body.sessions) {
        await tx.sessionType.create({
          data: {
            expertProfileId: expert.id,
            title: s.title,
            description: s.description,
            durationMinutes: s.durationMinutes,
            priceMinor: s.priceMinor,
            currency: s.currency.toLowerCase(),
            active: s.active ?? true,
          },
        });
      }
      await tx.expertProfile.update({
        where: { id: expert.id },
        data: { onboardingStep: OnboardingStep.AVAILABILITY },
      });
    });

    const sessions = await prisma.sessionType.findMany({
      where: { expertProfileId: expert.id, active: true },
      orderBy: { durationMinutes: "asc" },
    });
    return NextResponse.json({ sessions });
  } catch (error) {
    return jsonError(error);
  }
}
