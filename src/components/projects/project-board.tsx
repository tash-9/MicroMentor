"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { apiRequest } from "@/lib/api-client";

type Project = {
  id: string;
  title: string;
  description: string | null;
  difficulty: string | null;
  technologies: string[];
  requirements: string[];
  skill_name: string | null;
  status: string;
  github_url: string | null;
};

export function ProjectBoard({ projects }: { projects: Project[] }) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function generate() {
    setPending(true);
    setError(null);
    try {
      await apiRequest("/projects/generate", { method: "POST" });
      router.refresh();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not recommend projects");
    } finally {
      setPending(false);
    }
  }

  async function saveLink(projectId: string, githubUrl: string) {
    setError(null);
    try {
      await apiRequest(`/projects/${projectId}`, {
        method: "PATCH",
        body: JSON.stringify({ github_url: githubUrl }),
      });
      router.refresh();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not save the link");
    }
  }

  return (
    <div className="space-y-4">
      <Button type="button" onClick={generate} disabled={pending}>
        {pending ? "Choosing projects…" : "Recommend projects from my gaps"}
      </Button>
      {error ? <p className="text-sm text-danger">{error}</p> : null}
      <div className="grid gap-4">
        {projects.map((project) => (
          <article key={project.id} className="rounded-3xl border border-line bg-card p-5">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="font-display text-xl font-semibold text-ink">{project.title}</h2>
              {project.difficulty ? <span className="rounded-full bg-accent-soft px-2 py-0.5 text-xs font-medium text-accent">{project.difficulty}</span> : null}
              {project.skill_name ? <span className="text-xs text-muted">{project.skill_name}</span> : null}
            </div>
            <p className="mt-2 text-sm leading-6 text-muted">{project.description}</p>
            <p className="mt-3 text-xs font-semibold uppercase tracking-wide text-muted">Technologies</p>
            <p className="mt-1 text-sm text-ink">{project.technologies.join(", ")}</p>
            <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-muted">
              {project.requirements.map((requirement) => (
                <li key={requirement}>{requirement}</li>
              ))}
            </ul>
            <form
              className="mt-4 flex flex-col gap-2 sm:flex-row"
              onSubmit={(event) => {
                event.preventDefault();
                const data = new FormData(event.currentTarget);
                void saveLink(project.id, String(data.get("github_url") ?? ""));
              }}
            >
              <Input name="github_url" type="url" placeholder="https://github.com/you/project" defaultValue={project.github_url ?? ""} />
              <Button type="submit" variant="outline">Save GitHub link</Button>
            </form>
          </article>
        ))}
      </div>
    </div>
  );
}
