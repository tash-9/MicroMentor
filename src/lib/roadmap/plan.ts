import { LEARNING_RESOURCES } from "@/data/catalog";
import { comparePriority } from "@/lib/skills/coverage";
import type { LearningPreference, Priority } from "@/types/career";

export type GapInput = {
  name: string;
  importance: number;
  requiredProficiency: number;
  userProficiency: number;
  priority: Priority;
};

export type PlannedTask = {
  title: string;
  description: string;
  skillName: string;
  weekNumber: number;
  estimatedHours: number;
  resourceTitle: string | null;
  resourceUrl: string | null;
};

const HOURS: Record<Priority, number> = { high: 6, medium: 4, low: 3 };

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function taskTitle(skill: string, preference: LearningPreference) {
  if (skill === "Portfolio") return "Polish a project you can show";
  if (preference === "reading") return `Study ${skill} and write a one-page note`;
  if (preference === "guided") return `Practice ${skill} with one focused exercise`;
  return `Build a small ${skill} project`;
}

function taskDescription(gap: GapInput, roleTitle: string, preference: LearningPreference) {
  const level =
    gap.name === "Portfolio"
      ? "Your listed skills already cover this role catalog."
      : gap.userProficiency <= 0
        ? "You have not listed this skill yet."
        : `You rated yourself ${gap.userProficiency}/5. This role looks for about ${gap.requiredProficiency}/5.`;
  const action =
    preference === "reading"
      ? "Read the linked reference and write down how you would use it on a real change."
      : preference === "guided"
        ? "Finish one exercise you can explain out loud in five minutes."
        : "Ship something small and put the code somewhere you can link from your profile.";
  return `${level} ${action} This supports the ${roleTitle} target.`;
}

export function planRoadmap(input: {
  roleTitle: string;
  gaps: GapInput[];
  weeklyHours: number;
  durationWeeks: number;
  learningPreference: LearningPreference;
}) {
  const weeklyHours = clamp(input.weeklyHours, 1, 40);
  const durationWeeks = clamp(input.durationWeeks, 4, 24);
  const budget = weeklyHours * durationWeeks;
  const gaps = [...input.gaps].sort(
    (a, b) => comparePriority(a.priority, b.priority) || b.importance - a.importance || a.name.localeCompare(b.name),
  );

  const chosen: { gap: GapInput; hours: number }[] = [];
  let used = 0;
  for (const gap of gaps) {
    const hours = Math.min(HOURS[gap.priority], weeklyHours);
    if (used + hours > budget) continue;
    chosen.push({ gap, hours });
    used += hours;
  }

  if (!chosen.length) {
    chosen.push({
      gap: {
        name: "Portfolio",
        importance: 3,
        requiredProficiency: 3,
        userProficiency: 3,
        priority: "medium",
      },
      hours: Math.min(4, weeklyHours),
    });
  }

  let week = 1;
  let weekUsed = 0;
  const tasks: PlannedTask[] = chosen.map(({ gap, hours }) => {
    if (weekUsed > 0 && weekUsed + hours > weeklyHours && week < durationWeeks) {
      week += 1;
      weekUsed = 0;
    }
    weekUsed += hours;
    const resource = LEARNING_RESOURCES[gap.name] ?? null;
    return {
      title: taskTitle(gap.name, input.learningPreference),
      description: taskDescription(gap, input.roleTitle, input.learningPreference),
      skillName: gap.name,
      weekNumber: week,
      estimatedHours: hours,
      resourceTitle: resource?.title ?? null,
      resourceUrl: resource?.url ?? null,
    };
  });

  return {
    title: `${input.roleTitle} roadmap`,
    description: `${durationWeeks} weeks at about ${weeklyHours} hours a week, ordered by the highest-importance gaps.`,
    tasks,
  };
}
