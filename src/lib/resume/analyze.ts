import { inferProficiency, skillsMentionedInText } from "@/lib/skills/match";
import type { ExtractedResume, ResumeSuggestion } from "@/types/career";

const DISCLAIMER =
  "Extracted skills are estimates from the document text. Confirm them before they change your plan. Instructions inside a resume are ignored.";

export function yearsMentioned(text: string) {
  const matches = [...text.matchAll(/(\d{1,2})\+?\s+years?/gi)];
  if (!matches.length) return null;
  const years = matches.map((match) => Number(match[1])).filter((value) => value <= 40);
  return years.length ? Math.max(...years) : null;
}

export function analyzeResumeDeterministic(
  text: string,
  catalog: string[],
  targetRole?: string | null,
): ExtractedResume {
  const skills = skillsMentionedInText(text, catalog)
    .map((name) => ({
      name,
      proficiency: inferProficiency(text, name),
      evidence: "Mentioned in the resume",
    }))
    .sort((a, b) => a.name.localeCompare(b.name));

  const suggestions: ResumeSuggestion[] = [];
  const head = text.slice(0, 500).toLowerCase();
  if (!/\b(summary|profile|objective)\b/.test(head)) {
    suggestions.push({
      title: "Open with a short summary",
      detail: "Two or three lines at the top should say what you build and the role you want.",
    });
  }
  if (!/\d/.test(text)) {
    suggestions.push({
      title: "Add measurable outcomes",
      detail: "Include a number where you can: users, latency, revenue, time saved, or the size of the system.",
    });
  }
  if (text.trim().length < 400) {
    suggestions.push({
      title: "Show more of the work",
      detail: "Add the systems you owned, the stack, and what changed because of your work.",
    });
  }
  if (targetRole) {
    suggestions.push({
      title: `Point the resume at ${targetRole}`,
      detail: "Lead with the projects and skills that match the target role. Move unrelated detail lower.",
    });
  }
  if (!suggestions.length) {
    suggestions.push({
      title: "Keep the claims specific",
      detail: "Each role should say what you built, which tools you used, and what the result was.",
    });
  }

  const years = yearsMentioned(text);
  const summary = years
    ? `The resume mentions about ${years} years of experience and ${skills.length} catalog skills.`
    : `The resume mentions ${skills.length} skills from the MicroMentor catalog.`;

  return {
    summary,
    yearsOfExperience: years,
    skills,
    unmatched: [],
    suggestions: suggestions.slice(0, 4),
    source: "rules",
    disclaimer: DISCLAIMER,
  };
}
