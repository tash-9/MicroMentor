"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { SkillPicker } from "@/components/skills/skill-picker";
import { Button } from "@/components/ui/button";
import { Input, Label, Select } from "@/components/ui/input";
import { apiRequest } from "@/lib/api-client";
import { EXPERIENCE_LEVELS, LEARNING_PREFERENCES, type SkillChoice } from "@/types/career";

const PREFERENCE_LABELS = {
  project_based: "Project based",
  guided: "Guided exercises",
  reading: "Reading and notes",
};

export function OnboardingForm({
  roles,
  catalog,
  initial,
}: {
  roles: { title: string }[];
  catalog: { name: string; category: string | null }[];
  initial: {
    fullName: string;
    experienceLevel: string;
    targetRole: string;
    githubUrl: string;
    portfolioUrl: string;
    weeklyHours: number;
    learningPreference: string;
    skills: SkillChoice[];
  };
}) {
  const router = useRouter();
  const [skills, setSkills] = useState<SkillChoice[]>(initial.skills);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError(null);
    const form = new FormData(event.currentTarget);
    try {
      await apiRequest("/onboarding", {
        method: "POST",
        body: JSON.stringify({
          full_name: String(form.get("full_name") ?? ""),
          experience_level: String(form.get("experience_level") ?? ""),
          target_role: String(form.get("target_role") ?? ""),
          github_url: String(form.get("github_url") ?? ""),
          portfolio_url: String(form.get("portfolio_url") ?? ""),
          weekly_hours: Number(form.get("weekly_hours") ?? 10),
          learning_preference: String(form.get("learning_preference") ?? "project_based"),
          skills,
        }),
      });
      router.push("/dashboard");
      router.refresh();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Something went wrong");
      setPending(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-8">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <Label htmlFor="full_name">Full name</Label>
          <Input id="full_name" name="full_name" defaultValue={initial.fullName} required minLength={2} />
        </div>
        <div>
          <Label htmlFor="experience_level">Experience level</Label>
          <Select id="experience_level" name="experience_level" defaultValue={initial.experienceLevel || "Junior"}>
            {EXPERIENCE_LEVELS.map((level) => (
              <option key={level}>{level}</option>
            ))}
          </Select>
        </div>
        <div>
          <Label htmlFor="target_role">Target role</Label>
          <Select id="target_role" name="target_role" defaultValue={initial.targetRole || roles[0]?.title} required>
            {roles.map((role) => (
              <option key={role.title}>{role.title}</option>
            ))}
          </Select>
        </div>
        <div>
          <Label htmlFor="weekly_hours">Hours you can learn each week</Label>
          <Input id="weekly_hours" name="weekly_hours" type="number" min={1} max={40} defaultValue={initial.weeklyHours} required />
        </div>
        <div>
          <Label htmlFor="learning_preference">Learning preference</Label>
          <Select id="learning_preference" name="learning_preference" defaultValue={initial.learningPreference}>
            {LEARNING_PREFERENCES.map((preference) => (
              <option key={preference} value={preference}>
                {PREFERENCE_LABELS[preference]}
              </option>
            ))}
          </Select>
        </div>
        <div>
          <Label htmlFor="github_url">GitHub URL</Label>
          <Input id="github_url" name="github_url" type="url" placeholder="https://github.com/you" defaultValue={initial.githubUrl} />
        </div>
        <div>
          <Label htmlFor="portfolio_url">Portfolio URL</Label>
          <Input id="portfolio_url" name="portfolio_url" type="url" placeholder="https://" defaultValue={initial.portfolioUrl} />
        </div>
      </div>
      <div>
        <h2 className="font-display text-xl font-semibold text-ink">Skills you can use today</h2>
        <p className="mt-1 text-sm text-muted">Leave a skill unchecked if you have not used it. You can correct this after a resume upload.</p>
        <div className="mt-4">
          <SkillPicker catalog={catalog} selected={skills} onChange={setSkills} />
        </div>
      </div>
      {error ? <p className="text-sm text-danger">{error}</p> : null}
      <Button type="submit" disabled={pending}>
        {pending ? "Saving…" : "Save and open the dashboard"}
      </Button>
    </form>
  );
}
