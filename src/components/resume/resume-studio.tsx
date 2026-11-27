"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { apiRequest } from "@/lib/api-client";
import type { ExtractedResume } from "@/types/career";

type ResumeView = {
  id: string;
  original_filename: string | null;
  status: string;
  analysis: ExtractedResume | null;
};

export function ResumeStudio({ initial }: { initial: ResumeView | null }) {
  const router = useRouter();
  const [resume, setResume] = useState(initial);
  const [skills, setSkills] = useState(initial?.analysis?.skills ?? []);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  async function upload(file: File) {
    setPending(true);
    setError(null);
    setMessage(null);
    const body = new FormData();
    body.set("file", file);
    try {
      const result = await apiRequest<{ resume: ResumeView }>("/resumes/upload", { method: "POST", body });
      setResume(result.resume);
      setSkills(result.resume.analysis?.skills ?? []);
      router.refresh();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Upload failed");
    } finally {
      setPending(false);
    }
  }

  async function confirm() {
    if (!resume) return;
    setPending(true);
    setError(null);
    try {
      const result = await apiRequest<{ saved: number }>(`/resumes/${resume.id}/confirm`, {
        method: "POST",
        body: JSON.stringify({ skills }),
      });
      setMessage(`${result.saved} skills were added to your profile. Existing skills you did not confirm were left as they were.`);
      router.refresh();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not save skills");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="space-y-6">
      <label
        className="flex min-h-40 cursor-pointer flex-col items-center justify-center rounded-3xl border border-dashed border-line bg-card px-6 py-10 text-center"
        onDragOver={(event) => event.preventDefault()}
        onDrop={(event) => {
          event.preventDefault();
          const file = event.dataTransfer.files[0];
          if (file) void upload(file);
        }}
      >
        <span className="font-medium text-ink">{pending ? "Reading the resume…" : "Drop a PDF or text resume"}</span>
        <span className="mt-1 text-sm text-muted">5 MB maximum. The file stays on this server and is not public.</span>
        <input
          type="file"
          accept="application/pdf,text/plain,.pdf,.txt"
          className="sr-only"
          onChange={(event) => {
            const file = event.target.files?.[0];
            if (file) void upload(file);
          }}
        />
      </label>
      {error ? <p className="text-sm text-danger">{error}</p> : null}
      {resume?.analysis ? (
        <section className="space-y-4 rounded-3xl border border-line bg-card p-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-muted">{resume.original_filename}</p>
            <h2 className="mt-1 font-display text-2xl font-semibold text-ink">What we found</h2>
            <p className="mt-2 text-sm leading-6 text-muted">{resume.analysis.summary}</p>
            <p className="mt-2 text-xs leading-5 text-muted">{resume.analysis.disclaimer}</p>
          </div>
          <ul className="space-y-2">
            {resume.analysis.suggestions.map((suggestion) => (
              <li key={suggestion.title} className="rounded-2xl bg-background px-4 py-3">
                <p className="text-sm font-semibold text-ink">{suggestion.title}</p>
                <p className="mt-1 text-sm text-muted">{suggestion.detail}</p>
              </li>
            ))}
          </ul>
          <div className="space-y-2">
            {skills.map((skill) => (
              <label key={skill.name} className="flex items-center justify-between gap-3 rounded-xl border border-line px-3 py-2 text-sm">
                <span>{skill.name}</span>
                <select
                  aria-label={`${skill.name} proficiency`}
                  value={skill.proficiency}
                  onChange={(event) =>
                    setSkills((current) =>
                      current.map((item) =>
                        item.name === skill.name ? { ...item, proficiency: Number(event.target.value) } : item,
                      ),
                    )
                  }
                  className="h-8 rounded-lg border border-line bg-background px-2 text-xs"
                >
                  {[1, 2, 3, 4, 5].map((level) => (
                    <option key={level} value={level}>
                      {level}/5
                    </option>
                  ))}
                </select>
              </label>
            ))}
            {!skills.length ? <p className="text-sm text-muted">No catalog skills were found. You can add them on your profile.</p> : null}
          </div>
          <Button type="button" onClick={confirm} disabled={pending || !skills.length}>
            Save these skills to my profile
          </Button>
          {message ? <p className="text-sm text-success">{message}</p> : null}
        </section>
      ) : null}
    </div>
  );
}
