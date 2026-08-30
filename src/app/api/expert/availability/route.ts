import { z } from "zod";
import { NextResponse } from "next/server";
import { OnboardingStep } from "@prisma/client";
import { requireExpert } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { jsonError } from "@/lib/http";
import { badRequest } from "@/lib/errors";

const windowSchema = z.object({
  weekday: z.number().int().min(0).max(6),
  startMinutes: z.number().int().min(0).max(24 * 60 - 1),
  endMinutes: z.number().int().min(1).max(24 * 60),
  timezone: z.string().min(1).max(64),
});

const schema = z.object({
  windows: z.array(windowSchema).max(28),
});

export async function PUT(req: Request) {
  try {
    const user = await requireExpert();
    const expert = await prisma.expertProfile.findUnique({ where: { userId: user.id } });
    if (!expert) throw badRequest("Create an expert profile first");

    const body = schema.parse(await req.json());
    for (const w of body.windows) {
      if (w.endMinutes <= w.startMinutes) {
        throw badRequest("Each availability window must end after it starts");
      }
    }

    await prisma.$transaction([
      prisma.availability.deleteMany({ where: { expertProfileId: expert.id } }),
      ...body.windows.map((w) =>
        prisma.availability.create({
          data: {
            expertProfileId: expert.id,
            weekday: w.weekday,
            startMinutes: w.startMinutes,
            endMinutes: w.endMinutes,
            timezone: w.timezone,
          },
        }),
      ),
      prisma.expertProfile.update({
        where: { id: expert.id },
        data: { onboardingStep: OnboardingStep.STRIPE },
      }),
    ]);

    const availability = await prisma.availability.findMany({
      where: { expertProfileId: expert.id },
      orderBy: [{ weekday: "asc" }, { startMinutes: "asc" }],
    });
    return NextResponse.json({ availability });
  } catch (error) {
    return jsonError(error);
  }
}
