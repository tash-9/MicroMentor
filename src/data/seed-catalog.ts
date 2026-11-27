import type { PrismaClient } from "@prisma/client";
import { JOB_ROLES, SKILL_CATALOG } from "@/data/catalog";

export async function upsertCatalog(db: PrismaClient) {
  for (const skill of SKILL_CATALOG) {
    await db.skill.upsert({
      where: { name: skill.name },
      update: { category: skill.category },
      create: { name: skill.name, category: skill.category },
    });
  }

  for (const role of JOB_ROLES) {
    const saved = await db.jobRole.upsert({
      where: { title: role.title },
      update: { description: role.description },
      create: { title: role.title, description: role.description },
    });
    const skills = await db.skill.findMany({
      where: { name: { in: role.requirements.map((item) => item.skill) } },
    });
    const byName = new Map(skills.map((skill) => [skill.name, skill.id]));

    for (const requirement of role.requirements) {
      const skillId = byName.get(requirement.skill);
      if (!skillId) throw new Error(`Missing catalog skill: ${requirement.skill}`);
      await db.jobRequirement.upsert({
        where: { roleId_skillId: { roleId: saved.id, skillId } },
        update: {
          importance: requirement.importance,
          requiredProficiency: requirement.requiredProficiency,
        },
        create: {
          roleId: saved.id,
          skillId,
          importance: requirement.importance,
          requiredProficiency: requirement.requiredProficiency,
        },
      });
    }
  }
}
