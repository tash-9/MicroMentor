import { MAX_RESUME_BYTES } from "@/lib/config";
import { badRequest } from "@/lib/errors";

export function assertResumeFile(file: File) {
  const name = file.name.toLowerCase();
  const isPdf = file.type === "application/pdf" || name.endsWith(".pdf");
  const isText = file.type === "text/plain" || name.endsWith(".txt");
  if (!isPdf && !isText) throw badRequest("Upload a PDF or a plain-text resume");
  if (file.size <= 0) throw badRequest("That file is empty");
  if (file.size > MAX_RESUME_BYTES) throw badRequest("Resume files must be 5 MB or smaller");
  return isPdf ? "pdf" : "txt";
}

export function safeFilename(name: string) {
  const base = name.split(/[/\\]/).pop() ?? "resume";
  return base.replace(/[^\w.\- ]+/g, "").slice(0, 180) || "resume";
}

export async function extractResumeText(file: File, kind: "pdf" | "txt") {
  if (kind === "txt") return (await file.text()).slice(0, 100_000);
  const { extractText, getDocumentProxy } = await import("unpdf");
  const pdf = await getDocumentProxy(new Uint8Array(await file.arrayBuffer()));
  const result = await extractText(pdf, { mergePages: true });
  const text = Array.isArray(result.text) ? result.text.join("\n") : result.text;
  return text.slice(0, 100_000);
}
