import { prisma } from "@/lib/db";
import { badRequest, notFound } from "@/lib/errors";
import { planRoadmap } from "@/lib/roadmap/plan";
import type { LearningPreference } from "@/types/career";
import { ensureCatalog } from "@/server/catalog";
import { gapReport } from "@/server/gaps";

export async function currentRoadmap(userId: string) {
  const roadmap = await prisma.roadmap.findFirst({
    where: { userId, status: "active" },
    orderBy: { createdAt: "desc" },
    include: {
      role: true,
      tasks: { orderBy: [{ weekNumber: "asc" }, { createdAt: "asc" }], include: { skill: true } },
    },
  });
  if (!roadmap) return null;
  return {
    id: roadmap.id,
    title: roadmap.title,
    description: roadmap.description,
    status: roadmap.status,
    target_role: roadmap.role?.title ?? null,
    tasks: roadmap.tasks.map((task) => ({
      id: task.id,
      title: task.title,
      description: task.description,
      skill: task.skill?.name ?? null,
      week_number: task.weekNumber,
      estimated_hours: task.estimatedHours,
      resource_title: task.resourceTitle,
      resource_url: task.resourceUrl,
      status: task.status,
      completed_at: task.completedAt,
    })),
  };
}

export async function generateRoadmap(
  userId: string,
  input: {
    target_role?: string;
    weekly_hours: number;
    duration_weeks: number;
    learning_preference: LearningPreference;
  },
) {
  await ensureCatalog();
  if (input.target_role) {
    const role = await prisma.jobRole.findUnique({ where: { title: input.target_role } });
    if (!role) throw badRequest("Choose a role from the catalog");
  }
  await prisma.profile.update({
    where: { userId },
    data: {
      targetRole: input.target_role,
      weeklyHours: input.weekly_hours,
      learningPreference: input.learning_preference,
    },
  });
  const report = await gapReport(userId);
  const plan = planRoadmap({
    roleTitle: report.target_role,
    weeklyHours: input.weekly_hours,
    durationWeeks: input.duration_weeks,
    learningPreference: input.learning_preference,
    gaps: report.missing_skills.map((skill) => ({
      name: skill.name,
      importance: skill.importance,
      requiredProficiency: skill.required_proficiency,
      userProficiency: skill.user_proficiency,
      priority: skill.priority,
    })),
  });
  const skills = await prisma.skill.findMany({
    where: { name: { in: plan.tasks.map((task) => task.skillName) } },
  });
  const skillIds = new Map(skills.map((skill) => [skill.name, skill.id]));

  await prisma.roadmap.updateMany({ where: { userId, status: "active" }, data: { status: "archived" } });
  await prisma.roadmap.create({
    data: {
      userId,
      roleId: report.role_id,
      title: plan.title,
      description: plan.description,
      tasks: {
        create: plan.tasks.map((task) => ({
          title: task.title,
          description: task.description,
          skillId: skillIds.get(task.skillName),
          weekNumber: task.weekNumber,
          estimatedHours: task.estimatedHours,
          resourceTitle: task.resourceTitle,
          resourceUrl: task.resourceUrl,
        })),
      },
    },
  });
  return currentRoadmap(userId);
}

export async function updateTask(userId: string, taskId: string, status: "pending" | "completed") {
  const task = await prisma.roadmapTask.findFirst({
    where: { id: taskId, roadmap: { userId } },
  });
  if (!task) throw notFound("Task not found");
  if (status !== "pending" && status !== "completed") throw badRequest("Unknown task status");
  await prisma.roadmapTask.update({
    where: { id: task.id },
    data: { status, completedAt: status === "completed" ? new Date() : null },
  });
  return { id: task.id, status };
}
