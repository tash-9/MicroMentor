export type Priority = "high" | "medium" | "low";
export type LearningPreference = "project_based" | "guided" | "reading";
export type ExperienceLevel = "Student" | "Junior" | "Mid-level" | "Senior" | "Lead";

export const EXPERIENCE_LEVELS = ["Student", "Junior", "Mid-level", "Senior", "Lead"] as const;
export const LEARNING_PREFERENCES = ["project_based", "guided", "reading"] as const;

export const READINESS_DISCLAIMER =
  "This percentage is a weighted skill-coverage estimate from the role catalog and the skills you reported. It is not a prediction that you will be hired.";

export type SkillChoice = {
  name: string;
  proficiency: number;
};

export type ExtractedSkill = {
  name: string;
  proficiency: number;
  evidence: string;
};

export type ResumeSuggestion = {
  title: string;
  detail: string;
};

export type ExtractedResume = {
  summary: string;
  yearsOfExperience: number | null;
  skills: ExtractedSkill[];
  unmatched: string[];
  suggestions: ResumeSuggestion[];
  source: "rules" | "openai";
  disclaimer: string;
};
