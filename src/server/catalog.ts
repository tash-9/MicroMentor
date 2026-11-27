import { prisma } from "@/lib/db";
import { upsertCatalog } from "@/data/seed-catalog";

let pending: Promise<void> | null = null;

export function ensureCatalog() {
  pending ??= upsertCatalog(prisma).catch((error: unknown) => {
    pending = null;
    throw error;
  });
  return pending;
}

export async function listSkills() {
  await ensureCatalog();
  return prisma.skill.findMany({ orderBy: [{ category: "asc" }, { name: "asc" }] });
}

export async function listRoles() {
  await ensureCatalog();
  const roles = await prisma.jobRole.findMany({
    orderBy: { title: "asc" },
    include: { requirements: { include: { skill: true } } },
  });
  return roles.map((role) => ({
    id: role.id,
    title: role.title,
    description: role.description,
    requirements: role.requirements
      .map((requirement) => ({
        skill: requirement.skill.name,
        category: requirement.skill.category,
        importance: requirement.importance,
        required_proficiency: requirement.requiredProficiency,
      }))
      .sort((a, b) => b.importance - a.importance || a.skill.localeCompare(b.skill)),
  }));
}
