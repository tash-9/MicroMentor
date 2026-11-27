import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { prisma } from "@/lib/db";
import { badRequest, notFound } from "@/lib/errors";
import { rateLimit } from "@/lib/rate-limit";
import { analyzeResume } from "@/lib/ai/resume";
import { assertResumeFile, extractResumeText, safeFilename } from "@/lib/resume/extract";
import type { ExtractedResume, SkillChoice } from "@/types/career";
import { mergeUserSkills } from "@/server/account";
import { ensureCatalog } from "@/server/catalog";

function isExtracted(value: unknown): value is ExtractedResume {
  return Boolean(value && typeof value === "object" && "skills" in value && "summary" in value);
}

export function presentResume(resume: {
  id: string;
  originalFilename: string | null;
  status: string;
  extractedData: unknown;
  createdAt: Date;
}) {
  return {
    id: resume.id,
    original_filename: resume.originalFilename,
    status: resume.status,
    created_at: resume.createdAt,
    analysis: isExtracted(resume.extractedData) ? resume.extractedData : null,
  };
}

async function runAnalysis(userId: string, text: string) {
  await ensureCatalog();
  const [catalog, profile] = await Promise.all([
    prisma.skill.findMany({ select: { name: true } }),
    prisma.profile.findUnique({ where: { userId } }),
  ]);
  const allowModel = Boolean(process.env.OPENAI_API_KEY) && rateLimit(`ai:${userId}`, 8, 60 * 60 * 1000);
  return analyzeResume(
    text,
    catalog.map((skill) => skill.name),
    profile?.targetRole,
    allowModel,
  );
}

export async function uploadResume(userId: string, file: File) {
  const kind = assertResumeFile(file);
  let text = "";
  try {
    text = (await extractResumeText(file, kind)).trim();
  } catch {
    throw badRequest("Could not read that file. Export a text-based PDF, or upload a .txt file.");
  }
  if (text.length < 40) throw badRequest("Not enough text was found in that file");

  const id = crypto.randomUUID();
  const filename = `${id}.${kind}`;
  const directory = path.join(process.cwd(), "storage", "resumes", userId);
  await mkdir(directory, { recursive: true });
  await writeFile(path.join(directory, filename), Buffer.from(await file.arrayBuffer()));

  const analysis = await runAnalysis(userId, text);
  const resume = await prisma.resume.create({
    data: {
      id,
      userId,
      filePath: path.join("storage", "resumes", userId, filename),
      originalFilename: safeFilename(file.name),
      status: "analyzed",
      extractedText: text,
      extractedData: analysis,
    },
  });
  return presentResume(resume);
}

export async function listResumes(userId: string) {
  const resumes = await prisma.resume.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    take: 8,
  });
  return resumes.map(presentResume);
}

export async function getResume(userId: string, resumeId: string) {
  const resume = await prisma.resume.findFirst({ where: { id: resumeId, userId } });
  if (!resume) throw notFound("Resume not found");
  return presentResume(resume);
}

export async function reanalyzeResume(userId: string, resumeId: string) {
  const resume = await prisma.resume.findFirst({ where: { id: resumeId, userId } });
  if (!resume) throw notFound("Resume not found");
  if (!resume.extractedText) throw badRequest("This resume has no extracted text");
  const analysis = await runAnalysis(userId, resume.extractedText);
  const updated = await prisma.resume.update({
    where: { id: resume.id },
    data: { status: "analyzed", extractedData: analysis },
  });
  return presentResume(updated);
}

export async function confirmResumeSkills(userId: string, resumeId: string, skills: SkillChoice[]) {
  const resume = await prisma.resume.findFirst({ where: { id: resumeId, userId } });
  if (!resume || !isExtracted(resume.extractedData)) throw notFound("Resume analysis not found");
  const allowed = new Set(resume.extractedData.skills.map((skill) => skill.name));
  const picked = skills.filter((skill) => allowed.has(skill.name));
  if (!picked.length) throw badRequest("Choose at least one extracted skill");
  await mergeUserSkills(userId, picked, "resume");
  return { saved: picked.length };
}
