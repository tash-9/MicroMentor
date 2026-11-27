import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import { badRequest, conflict, unauthorized } from "@/lib/errors";
import { hashPassword, verifyPassword } from "@/lib/password";
import { createSession, destroySession, getCurrentUser } from "@/lib/session";
import type { ExperienceLevel, LearningPreference, SkillChoice } from "@/types/career";
import { ensureCatalog } from "@/server/catalog";

export async function requireUser(req?: Request) {
  const user = await getCurrentUser(req);
  if (!user) throw unauthorized();
  return user;
}

function publicProfile(user: NonNullable<Awaited<ReturnType<typeof getCurrentUser>>>) {
  return {
    id: user.id,
    email: user.email,
    profile: user.profile
      ? {
          full_name: user.profile.fullName,
          bio: user.profile.bio,
          experience_level: user.profile.experienceLevel,
          target_role: user.profile.targetRole,
          github_url: user.profile.githubUrl,
          portfolio_url: user.profile.portfolioUrl,
          weekly_hours: user.profile.weeklyHours,
          learning_preference: user.profile.learningPreference,
          onboarding_complete: user.profile.onboardingComplete,
        }
      : null,
  };
}

export async function userWithSkills(userId: string) {
  const user = await prisma.user.findUniqueOrThrow({
    where: { id: userId },
    include: {
      profile: true,
      skills: { include: { skill: true }, orderBy: { skill: { name: "asc" } } },
    },
  });
  return {
    ...publicProfile(user),
    skills: user.skills.map((item) => ({
      name: item.skill.name,
      category: item.skill.category,
      proficiency: item.proficiency,
      source: item.source,
    })),
  };
}

async function skillIds(names: string[]) {
  await ensureCatalog();
  const unique = [...new Set(names)];
  const rows = await prisma.skill.findMany({ where: { name: { in: unique } } });
  if (rows.length !== unique.length) {
    const known = new Set(rows.map((row) => row.name));
    const missing = unique.filter((name) => !known.has(name));
    throw badRequest(`Unknown skill: ${missing[0] ?? "selection"}`);
  }
  return new Map(rows.map((row) => [row.name, row.id]));
}

async function writeSkills(userId: string, skills: SkillChoice[], source: string, replace: boolean) {
  if (!skills.length && replace) {
    await prisma.userSkill.deleteMany({ where: { userId } });
    return;
  }
  const ids = await skillIds(skills.map((skill) => skill.name));
  await prisma.$transaction(async (tx) => {
    if (replace) {
      await tx.userSkill.deleteMany({ where: { userId, skillId: { notIn: [...ids.values()] } } });
    }
    for (const skill of skills) {
      const skillId = ids.get(skill.name);
      if (!skillId) continue;
      await tx.userSkill.upsert({
        where: { userId_skillId: { userId, skillId } },
        update: { proficiency: skill.proficiency, source },
        create: { userId, skillId, proficiency: skill.proficiency, source },
      });
      await tx.assessment.create({
        data: { userId, skillId, score: skill.proficiency * 20, assessmentType: source },
      });
    }
  });
}

export function replaceUserSkills(userId: string, skills: SkillChoice[], source: string) {
  return writeSkills(userId, skills, source, true);
}

export function mergeUserSkills(userId: string, skills: SkillChoice[], source: string) {
  return writeSkills(userId, skills, source, false);
}

export async function registerAccount(input: { email: string; password: string; fullName: string }) {
  const email = input.email.toLowerCase();
  const passwordHash = await hashPassword(input.password);
  try {
    const user = await prisma.user.create({
      data: {
        email,
        passwordHash,
        profile: { create: { fullName: input.fullName } },
      },
    });
    const token = await createSession(user.id);
    return { token, userId: user.id };
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      throw conflict("An account with that email already exists");
    }
    throw error;
  }
}

export async function loginAccount(input: { email: string; password: string }) {
  const user = await prisma.user.findUnique({ where: { email: input.email.toLowerCase() } });
  if (!user || !(await verifyPassword(input.password, user.passwordHash))) {
    throw unauthorized("Email or password is incorrect");
  }
  const token = await createSession(user.id);
  return { token, userId: user.id };
}

export async function logoutAccount(req?: Request) {
  await destroySession(req);
}

export async function updateProfile(
  userId: string,
  input: {
    full_name?: string;
    bio?: string | null;
    experience_level?: ExperienceLevel;
    target_role?: string;
    github_url?: string | null;
    portfolio_url?: string | null;
    weekly_hours?: number;
    learning_preference?: LearningPreference;
  },
) {
  if (input.target_role) {
    await ensureCatalog();
    const role = await prisma.jobRole.findUnique({ where: { title: input.target_role } });
    if (!role) throw badRequest("Choose a role from the catalog");
  }
  await prisma.profile.upsert({
    where: { userId },
    update: {
      fullName: input.full_name,
      bio: input.bio,
      experienceLevel: input.experience_level,
      targetRole: input.target_role,
      githubUrl: input.github_url,
      portfolioUrl: input.portfolio_url,
      weeklyHours: input.weekly_hours,
      learningPreference: input.learning_preference,
    },
    create: {
      userId,
      fullName: input.full_name,
      bio: input.bio,
      experienceLevel: input.experience_level,
      targetRole: input.target_role,
      githubUrl: input.github_url,
      portfolioUrl: input.portfolio_url,
      weeklyHours: input.weekly_hours,
      learningPreference: input.learning_preference,
    },
  });
}

export async function completeOnboarding(
  userId: string,
  input: {
    full_name: string;
    experience_level: ExperienceLevel;
    target_role: string;
    github_url: string | null;
    portfolio_url: string | null;
    weekly_hours: number;
    learning_preference: LearningPreference;
    skills: SkillChoice[];
  },
) {
  await ensureCatalog();
  const role = await prisma.jobRole.findUnique({ where: { title: input.target_role } });
  if (!role) throw badRequest("Choose a role from the catalog");
  await replaceUserSkills(userId, input.skills, "self_reported");
  await prisma.profile.upsert({
    where: { userId },
    update: {
      fullName: input.full_name,
      experienceLevel: input.experience_level,
      targetRole: input.target_role,
      githubUrl: input.github_url,
      portfolioUrl: input.portfolio_url,
      weeklyHours: input.weekly_hours,
      learningPreference: input.learning_preference,
      onboardingComplete: true,
    },
    create: {
      userId,
      fullName: input.full_name,
      experienceLevel: input.experience_level,
      targetRole: input.target_role,
      githubUrl: input.github_url,
      portfolioUrl: input.portfolio_url,
      weeklyHours: input.weekly_hours,
      learningPreference: input.learning_preference,
      onboardingComplete: true,
    },
  });
}
