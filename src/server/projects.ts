import { prisma } from "@/lib/db";
import { badRequest, notFound } from "@/lib/errors";
import { recommendProjects } from "@/lib/projects/recommend";
import { gapReport } from "@/server/gaps";

function asStrings(value: unknown) {
  return Array.isArray(value) ? value.filter((item): item is string => typeof item === "string") : [];
}

export async function listProjects(userId: string) {
  const projects = await prisma.project.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
  });
  return projects.map((project) => ({
    id: project.id,
    title: project.title,
    description: project.description,
    difficulty: project.difficulty,
    technologies: asStrings(project.technologies),
    requirements: asStrings(project.requirements),
    skill_name: project.skillName,
    status: project.status,
    github_url: project.githubUrl,
  }));
}

export async function generateProjects(userId: string) {
  const report = await gapReport(userId);
  const drafts = recommendProjects(
    report.missing_skills.map((skill) => ({
      name: skill.name,
      importance: skill.importance,
      requiredProficiency: skill.required_proficiency,
      userProficiency: skill.user_proficiency,
      priority: skill.priority,
    })),
    report.target_role,
  );
  await prisma.project.deleteMany({
    where: { userId, status: "recommended", githubUrl: null },
  });
  await prisma.project.createMany({
    data: drafts.map((draft) => ({
      userId,
      title: draft.title,
      description: draft.description,
      difficulty: draft.difficulty,
      technologies: draft.technologies,
      requirements: draft.requirements,
      skillName: draft.skillName,
    })),
  });
  return listProjects(userId);
}

export async function updateProject(
  userId: string,
  projectId: string,
  input: { github_url?: string | null; status?: "recommended" | "in_progress" | "submitted" },
) {
  const project = await prisma.project.findFirst({ where: { id: projectId, userId } });
  if (!project) throw notFound("Project not found");
  const status = input.github_url ? "submitted" : input.status;
  if (input.status && !["recommended", "in_progress", "submitted"].includes(input.status)) {
    throw badRequest("Unknown project status");
  }
  await prisma.project.update({
    where: { id: project.id },
    data: {
      githubUrl: input.github_url === undefined ? undefined : input.github_url,
      status,
    },
  });
  return listProjects(userId);
}
