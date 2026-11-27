"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { SkillPicker } from "@/components/skills/skill-picker";
import { Button } from "@/components/ui/button";
import { Input, Label, Select, Textarea } from "@/components/ui/input";
import { apiRequest } from "@/lib/api-client";
import { EXPERIENCE_LEVELS, type SkillChoice } from "@/types/career";

export function ProfileForm({
  roles,
  catalog,
  initial,
}: {
  roles: { title: string }[];
  catalog: { name: string; category: string | null }[];
  initial: {
    fullName: string;
    bio: string;
    experienceLevel: string;
    targetRole: string;
    githubUrl: string;
    portfolioUrl: string;
    skills: SkillChoice[];
  };
}) {
  const router = useRouter();
  const [skills, setSkills] = useState(initial.skills);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [saved, setSaved] = useState(false);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setSaved(false);
    setError(null);
    const form = new FormData(event.currentTarget);
    try {
      await apiRequest("/users/me", {
        method: "PUT",
        body: JSON.stringify({
          full_name: String(form.get("full_name") ?? ""),
          bio: String(form.get("bio") ?? ""),
          experience_level: String(form.get("experience_level") ?? ""),
          target_role: String(form.get("target_role") ?? ""),
          github_url: String(form.get("github_url") ?? ""),
          portfolio_url: String(form.get("portfolio_url") ?? ""),
          skills,
        }),
      });
      setSaved(true);
      router.refresh();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Something went wrong");
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-8">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <Label htmlFor="full_name">Full name</Label>
          <Input id="full_name" name="full_name" defaultValue={initial.fullName} required />
        </div>
        <div>
          <Label htmlFor="experience_level">Experience level</Label>
          <Select id="experience_level" name="experience_level" defaultValue={initial.experienceLevel || "Junior"}>
            {EXPERIENCE_LEVELS.map((level) => (
              <option key={level}>{level}</option>
            ))}
          </Select>
        </div>
        <div className="sm:col-span-2">
          <Label htmlFor="bio">Bio</Label>
          <Textarea id="bio" name="bio" defaultValue={initial.bio} maxLength={2000} />
        </div>
        <div>
          <Label htmlFor="target_role">Target role</Label>
          <Select id="target_role" name="target_role" defaultValue={initial.targetRole} required>
            {roles.map((role) => (
              <option key={role.title}>{role.title}</option>
            ))}
          </Select>
        </div>
        <div>
          <Label htmlFor="github_url">GitHub</Label>
          <Input id="github_url" name="github_url" type="url" defaultValue={initial.githubUrl} />
        </div>
        <div className="sm:col-span-2">
          <Label htmlFor="portfolio_url">Portfolio</Label>
          <Input id="portfolio_url" name="portfolio_url" type="url" defaultValue={initial.portfolioUrl} />
        </div>
      </div>
      <SkillPicker catalog={catalog} selected={skills} onChange={setSkills} />
      {error ? <p className="text-sm text-danger">{error}</p> : null}
      {saved ? <p className="text-sm text-success">Profile saved. Gap reports use this skill list.</p> : null}
      <Button type="submit" disabled={pending}>{pending ? "Saving…" : "Save profile"}</Button>
    </form>
  );
}
