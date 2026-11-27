"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input, Label, Select } from "@/components/ui/input";
import { apiRequest } from "@/lib/api-client";
import { LEARNING_PREFERENCES } from "@/types/career";

type Task = {
  id: string;
  title: string;
  description: string | null;
  skill: string | null;
  week_number: number | null;
  estimated_hours: number | null;
  resource_title: string | null;
  resource_url: string | null;
  status: string;
};

const PREFERENCE_LABELS = {
  project_based: "Project based",
  guided: "Guided exercises",
  reading: "Reading and notes",
};

export function RoadmapStudio({
  roles,
  defaults,
  roadmap,
}: {
  roles: { title: string }[];
  defaults: { targetRole: string; weeklyHours: number; learningPreference: string };
  roadmap: { id: string; title: string; description: string | null; target_role: string | null; tasks: Task[] } | null;
}) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function generate(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError(null);
    const form = new FormData(event.currentTarget);
    try {
      await apiRequest("/roadmaps/generate", {
        method: "POST",
        body: JSON.stringify({
          target_role: String(form.get("target_role") ?? ""),
          weekly_hours: Number(form.get("weekly_hours") ?? 10),
          duration_weeks: Number(form.get("duration_weeks") ?? 12),
          learning_preference: String(form.get("learning_preference") ?? "project_based"),
        }),
      });
      router.refresh();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not generate a roadmap");
    } finally {
      setPending(false);
    }
  }

  async function toggle(task: Task) {
    setError(null);
    try {
      await apiRequest(`/roadmaps/tasks/${task.id}`, {
        method: "PATCH",
        body: JSON.stringify({ status: task.status === "completed" ? "pending" : "completed" }),
      });
      router.refresh();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not update the task");
    }
  }

  const weeks = [...new Set((roadmap?.tasks ?? []).map((task) => task.week_number ?? 1))].sort((a, b) => a - b);

  return (
    <div className="space-y-6">
      <form onSubmit={generate} className="grid gap-4 rounded-3xl border border-line bg-card p-5 md:grid-cols-4">
        <div className="md:col-span-2">
          <Label htmlFor="target_role">Target role</Label>
          <Select id="target_role" name="target_role" defaultValue={defaults.targetRole}>
            {roles.map((role) => (
              <option key={role.title}>{role.title}</option>
            ))}
          </Select>
        </div>
        <div>
          <Label htmlFor="weekly_hours">Hours / week</Label>
          <Input id="weekly_hours" name="weekly_hours" type="number" min={1} max={40} defaultValue={defaults.weeklyHours} />
        </div>
        <div>
          <Label htmlFor="duration_weeks">Weeks</Label>
          <Input id="duration_weeks" name="duration_weeks" type="number" min={4} max={24} defaultValue={12} />
        </div>
        <div className="md:col-span-2">
          <Label htmlFor="learning_preference">Preference</Label>
          <Select id="learning_preference" name="learning_preference" defaultValue={defaults.learningPreference}>
            {LEARNING_PREFERENCES.map((preference) => (
              <option key={preference} value={preference}>{PREFERENCE_LABELS[preference]}</option>
            ))}
          </Select>
        </div>
        <div className="flex items-end md:col-span-2">
          <Button type="submit" disabled={pending} className="w-full">
            {pending ? "Building the plan…" : roadmap ? "Generate a new roadmap" : "Generate roadmap"}
          </Button>
        </div>
      </form>
      {error ? <p className="text-sm text-danger">{error}</p> : null}
      {roadmap ? (
        <section className="space-y-5">
          <div>
            <h2 className="font-display text-2xl font-semibold text-ink">{roadmap.title}</h2>
            <p className="mt-1 text-sm text-muted">{roadmap.description}</p>
          </div>
          {weeks.map((week) => {
            const tasks = roadmap.tasks.filter((task) => (task.week_number ?? 1) === week);
            const hours = tasks.reduce((sum, task) => sum + (task.estimated_hours ?? 0), 0);
            return (
              <div key={week}>
                <h3 className="text-sm font-semibold text-ink">Week {week} · {hours} hours</h3>
                <ul className="mt-2 space-y-2">
                  {tasks.map((task) => (
                    <li key={task.id} className="rounded-2xl border border-line bg-card p-4">
                      <div className="flex items-start gap-3">
                        <input
                          type="checkbox"
                          checked={task.status === "completed"}
                          onChange={() => toggle(task)}
                          aria-label={`Mark ${task.title} ${task.status === "completed" ? "incomplete" : "complete"}`}
                          className="mt-1 h-4 w-4 accent-indigo-600"
                        />
                        <div>
                          <p className={`font-medium ${task.status === "completed" ? "text-muted line-through" : "text-ink"}`}>{task.title}</p>
                          <p className="mt-1 text-sm leading-6 text-muted">{task.description}</p>
                          {task.resource_url ? (
                            <a href={task.resource_url} target="_blank" rel="noreferrer" className="mt-2 inline-block text-sm font-medium text-accent">
                              {task.resource_title || "Reference"}
                            </a>
                          ) : null}
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </section>
      ) : (
        <p className="text-sm text-muted">Generate a roadmap after your target role and current skills are saved.</p>
      )}
    </div>
  );
}
