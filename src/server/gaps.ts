import { prisma } from "@/lib/db";
import { badRequest } from "@/lib/errors";
import { gapPriority, readinessLabel, skillCoverage } from "@/lib/skills/coverage";
import { ensureCatalog } from "@/server/catalog";
import { READINESS_DISCLAIMER } from "@/types/career";

export async function gapReport(userId: string, roleId?: string | null) {
  await ensureCatalog();
  const profile = await prisma.profile.findUnique({ where: { userId } });
  const role = roleId
    ? await prisma.jobRole.findUnique({ where: { id: roleId } })
    : profile?.targetRole
      ? await prisma.jobRole.findUnique({ where: { title: profile.targetRole } })
      : null;
  if (!role) throw badRequest("Choose a target role before comparing skills");

  const [requirements, userSkills] = await Promise.all([
    prisma.jobRequirement.findMany({ where: { roleId: role.id }, include: { skill: true } }),
    prisma.userSkill.findMany({ where: { userId }, include: { skill: true } }),
  ]);
  const proficiency = new Map(userSkills.map((item) => [item.skillId, item.proficiency]));
  const scored = requirements.map((requirement) => {
    const userProficiency = proficiency.get(requirement.skillId) ?? 0;
    const row = {
      name: requirement.skill.name,
      category: requirement.skill.category,
      importance: requirement.importance,
      required_proficiency: requirement.requiredProficiency,
      user_proficiency: userProficiency,
      priority: gapPriority({
        importance: requirement.importance,
        requiredProficiency: requirement.requiredProficiency,
        userProficiency,
      }),
    };
    return row;
  });
  const coverage = skillCoverage(
    scored.map((item) => ({
      importance: item.importance,
      requiredProficiency: item.required_proficiency,
      userProficiency: item.user_proficiency,
    })),
  );

  return {
    role_id: role.id,
    target_role: role.title,
    skill_coverage: coverage,
    readiness_label: readinessLabel(coverage),
    disclaimer: READINESS_DISCLAIMER,
    existing_skills: scored
      .filter((item) => item.user_proficiency >= item.required_proficiency)
      .map((item) => ({ name: item.name, proficiency: item.user_proficiency, category: item.category })),
    missing_skills: scored
      .filter((item) => item.user_proficiency < item.required_proficiency)
      .sort((a, b) => b.importance - a.importance || a.name.localeCompare(b.name)),
    requirements: scored,
  };
}
