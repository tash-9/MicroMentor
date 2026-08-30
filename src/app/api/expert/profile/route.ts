import { z } from "zod";
import { NextResponse } from "next/server";
import { OnboardingStep, UserRole } from "@prisma/client";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { jsonError } from "@/lib/http";
import { badRequest, conflict } from "@/lib/errors";
import { trackEvent } from "@/lib/analytics";

const createSchema = z.object({
  username: z
    .string()
    .min(3)
    .max(32)
    .regex(/^[a-z0-9_-]+$/i, "Username may only contain letters, numbers, _ and -"),
  headline: z.string().max(160).optional(),
  timezone: z.string().min(1).max(64).optional(),
});

const patchSchema = z.object({
  headline: z.string().max(160).optional(),
  biography: z.string().max(8000).optional(),
  experience: z.string().max(8000).optional(),
  timezone: z.string().min(1).max(64).optional(),
  meetingUrl: z.string().url().optional().or(z.literal("")),
  photoUrl: z.string().url().optional().or(z.literal("")),
  skills: z.array(z.string().min(1).max(40)).max(20).optional(),
  categorySlugs: z.array(z.string().min(1).max(80)).max(10).optional(),
  onboardingStep: z.nativeEnum(OnboardingStep).optional(),
});

export async function GET() {
  try {
    const user = await requireUser();
    const expert = await prisma.expertProfile.findUnique({
      where: { userId: user.id },
      include: {
        skills: true,
        categories: true,
        sessionTypes: { orderBy: { durationMinutes: "asc" } },
        availability: { orderBy: [{ weekday: "asc" }, { startMinutes: "asc" }] },
      },
    });
    return NextResponse.json({ expert });
  } catch (error) {
    return jsonError(error);
  }
}

export async function POST(req: Request) {
  try {
    const user = await requireUser();
    const existing = await prisma.expertProfile.findUnique({ where: { userId: user.id } });
    if (existing) throw conflict("Expert profile already exists");

    const body = createSchema.parse(await req.json());
    const username = body.username.toLowerCase();
    const taken = await prisma.expertProfile.findUnique({ where: { username } });
    if (taken) throw conflict("Username is taken");

    const expert = await prisma.expertProfile.create({
      data: {
        userId: user.id,
        username,
        headline: body.headline,
        timezone: body.timezone ?? "UTC",
        onboardingStep: OnboardingStep.BIO,
      },
    });

    if (user.role === UserRole.CUSTOMER) {
      await prisma.user.update({ where: { id: user.id }, data: { role: UserRole.EXPERT } });
    }

    trackEvent(user.id, "expert_onboarding_started");
    return NextResponse.json({ expert }, { status: 201 });
  } catch (error) {
    return jsonError(error);
  }
}

export async function PATCH(req: Request) {
  try {
    const user = await requireUser();
    const expert = await prisma.expertProfile.findUnique({ where: { userId: user.id } });
    if (!expert) throw badRequest("Create an expert profile first");

    const body = patchSchema.parse(await req.json());

    if (body.categorySlugs) {
      const cats = await prisma.category.findMany({ where: { slug: { in: body.categorySlugs } } });
      await prisma.expertProfile.update({
        where: { id: expert.id },
        data: { categories: { set: cats.map((c) => ({ id: c.id })) } },
      });
    }

    if (body.skills) {
      await prisma.$transaction([
        prisma.expertSkill.deleteMany({ where: { expertProfileId: expert.id } }),
        ...body.skills.map((name) =>
          prisma.expertSkill.create({
            data: { expertProfileId: expert.id, name: name.trim() },
          }),
        ),
      ]);
    }

    const updated = await prisma.expertProfile.update({
      where: { id: expert.id },
      data: {
        headline: body.headline,
        biography: body.biography,
        experience: body.experience,
        timezone: body.timezone,
        meetingUrl: body.meetingUrl === "" ? null : body.meetingUrl,
        photoUrl: body.photoUrl === "" ? null : body.photoUrl,
        onboardingStep: body.onboardingStep,
      },
      include: {
        skills: true,
        categories: true,
        sessionTypes: true,
        availability: true,
      },
    });

    return NextResponse.json({ expert: updated });
  } catch (error) {
    return jsonError(error);
  }
}
