import { z } from "zod";
import { EXPERIENCE_LEVELS, LEARNING_PREFERENCES } from "@/types/career";

export const optionalHttpsUrl = z
  .union([z.string().max(300), z.null()])
  .optional()
  .transform((value) => {
    if (typeof value !== "string") return value;
    const trimmed = value.trim();
    return trimmed.length ? trimmed : null;
  })
  .refine((value) => value == null || /^https:\/\/\S+$/i.test(value), {
    message: "Use a full https URL",
  });

export const skillChoiceSchema = z.object({
  name: z.string().trim().min(1).max(100),
  proficiency: z.number().int().min(1).max(5),
});

export const registerSchema = z.object({
  email: z.string().trim().email().max(180),
  password: z.string().min(8).max(72),
  full_name: z.string().trim().min(2).max(120),
});

export const loginSchema = z.object({
  email: z.string().trim().email().max(180),
  password: z.string().min(1).max(72),
});

export const profileSchema = z.object({
  full_name: z.string().trim().min(2).max(120).optional(),
  bio: z.string().trim().max(2000).nullable().optional(),
  experience_level: z.enum(EXPERIENCE_LEVELS).optional(),
  target_role: z.string().trim().min(2).max(150).optional(),
  github_url: optionalHttpsUrl,
  portfolio_url: optionalHttpsUrl,
  weekly_hours: z.number().int().min(1).max(40).optional(),
  learning_preference: z.enum(LEARNING_PREFERENCES).optional(),
});

export const onboardingSchema = z.object({
  full_name: z.string().trim().min(2).max(120),
  experience_level: z.enum(EXPERIENCE_LEVELS),
  target_role: z.string().trim().min(2).max(150),
  github_url: optionalHttpsUrl,
  portfolio_url: optionalHttpsUrl,
  weekly_hours: z.number().int().min(1).max(40),
  learning_preference: z.enum(LEARNING_PREFERENCES),
  skills: z.array(skillChoiceSchema).max(40),
});

export const skillsReplaceSchema = z.object({
  skills: z.array(skillChoiceSchema).max(40),
});

export const roadmapGenerateSchema = z.object({
  target_role: z.string().trim().min(2).max(150).optional(),
  weekly_hours: z.number().int().min(1).max(40).default(10),
  duration_weeks: z.number().int().min(4).max(24).default(12),
  learning_preference: z.enum(LEARNING_PREFERENCES).default("project_based"),
});

export const taskUpdateSchema = z.object({
  status: z.enum(["pending", "completed"]),
});

export const projectUpdateSchema = z.object({
  github_url: optionalHttpsUrl,
  status: z.enum(["recommended", "in_progress", "submitted"]).optional(),
});

export const confirmSkillsSchema = z.object({
  skills: z.array(skillChoiceSchema).max(40),
});
