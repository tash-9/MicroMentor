import { prisma } from "@/lib/db";
import { gapReport } from "@/server/gaps";
import { currentRoadmap } from "@/server/roadmaps";

export async function dashboardSummary(userId: string) {
  const profile = await prisma.profile.findUnique({ where: { userId } });
  const [roadmap, projects, resumeCount, recentCompletions] = await Promise.all([
    currentRoadmap(userId),
    prisma.project.count({ where: { userId } }),
    prisma.resume.count({ where: { userId, status: "analyzed" } }),
    prisma.roadmapTask.count({
      where: {
        status: "completed",
        completedAt: { gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) },
        roadmap: { userId },
      },
    }),
  ]);

  let report: Awaited<ReturnType<typeof gapReport>> | null = null;
  if (profile?.targetRole) {
    try {
      report = await gapReport(userId);
    } catch {
      report = null;
    }
  }

  const tasks = roadmap?.tasks ?? [];
  const done = tasks.filter((task) => task.status === "completed").length;
  const nextTask = tasks.find((task) => task.status !== "completed") ?? null;
  const coverage = report?.skill_coverage ?? 0;

  let next = {
    href: "/profile",
    label: "Add your current skills",
    reason: "Skill coverage needs the skills you already have.",
  };
  if (!profile?.targetRole) {
    next = { href: "/onboarding", label: "Choose a target role", reason: "The gap report compares you with a role from the catalog." };
  } else if ((report?.requirements.length ?? 0) > 0 && coverage === 0 && (report?.existing_skills.length ?? 0) === 0) {
    next = { href: "/profile", label: "Add your current skills", reason: "The target role is set. List what you can already do." };
  } else if (!resumeCount) {
    next = { href: "/resume", label: "Analyze a resume", reason: "A resume can confirm skills you forgot to list." };
  } else if (!roadmap) {
    next = { href: "/roadmap", label: "Generate a roadmap", reason: "Turn the highest-priority gaps into weekly tasks." };
  } else if (nextTask) {
    next = { href: "/roadmap", label: nextTask.title, reason: `Week ${nextTask.week_number ?? 1} is the next open task.` };
  } else if (!projects) {
    next = { href: "/projects", label: "Pick a practice project", reason: "Projects turn the remaining gaps into evidence." };
  } else {
    next = { href: "/skill-analysis", label: "Review skill gaps", reason: "Check whether new evidence changed your coverage." };
  }

  return {
    target_role: profile?.targetRole ?? null,
    skill_coverage: report?.skill_coverage ?? null,
    readiness_label: report?.readiness_label ?? null,
    disclaimer: report?.disclaimer ?? null,
    roadmap_completion: tasks.length ? Math.round((done / tasks.length) * 100) : 0,
    roadmap_tasks_done: done,
    roadmap_tasks_total: tasks.length,
    learning_activity_30d: recentCompletions,
    project_count: projects,
    resume_count: resumeCount,
    next_action: next,
    requirements: report?.requirements ?? [],
  };
}
