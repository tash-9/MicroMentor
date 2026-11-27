import { PROJECT_BRIEFS } from "@/data/catalog";
import { comparePriority } from "@/lib/skills/coverage";
import type { GapInput } from "@/lib/roadmap/plan";

export type ProjectDraft = {
  title: string;
  description: string;
  difficulty: "beginner" | "intermediate" | "advanced";
  technologies: string[];
  requirements: string[];
  skillName: string;
};

function difficulty(gap: GapInput): ProjectDraft["difficulty"] {
  if (gap.requiredProficiency >= 5 && gap.userProficiency >= 2) return "advanced";
  if (gap.userProficiency === 0 && gap.requiredProficiency <= 3) return "beginner";
  if (gap.userProficiency >= 3) return "beginner";
  return "intermediate";
}

export function recommendProjects(gaps: GapInput[], roleTitle: string): ProjectDraft[] {
  const ranked = [...gaps]
    .filter((gap) => gap.userProficiency < gap.requiredProficiency)
    .sort((a, b) => comparePriority(a.priority, b.priority) || b.importance - a.importance)
    .slice(0, 3);

  if (!ranked.length) {
    return [
      {
        title: `Portfolio piece for ${roleTitle}`,
        description: "The catalog skills for this role are already covered. Turn one of them into a project you can walk through in an interview.",
        difficulty: "intermediate",
        technologies: ["Git"],
        requirements: [
          "Pick one skill you want to be asked about",
          "Write a short README that explains the decisions",
          "Link the repository from your profile",
        ],
        skillName: "Portfolio",
      },
    ];
  }

  return ranked.map((gap) => {
    const brief = PROJECT_BRIEFS[gap.name];
    return {
      title: brief?.title ?? `Practice project: ${gap.name}`,
      description:
        brief?.summary ??
        `A small project that raises ${gap.name} toward the level ${roleTitle} roles usually ask for.`,
      difficulty: difficulty(gap),
      technologies: brief?.technologies ?? [gap.name],
      requirements: brief?.requirements ?? [
        `Use ${gap.name} for the main part of the work`,
        "Write down what you would do differently next time",
        "Publish the result and keep the link",
      ],
      skillName: gap.name,
    };
  });
}
