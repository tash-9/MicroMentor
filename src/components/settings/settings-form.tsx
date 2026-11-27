"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input, Label, Select } from "@/components/ui/input";
import { apiRequest } from "@/lib/api-client";
import { LEARNING_PREFERENCES } from "@/types/career";

const PREFERENCE_LABELS = {
  project_based: "Project based",
  guided: "Guided exercises",
  reading: "Reading and notes",
};

export function SettingsForm({
  email,
  weeklyHours,
  learningPreference,
}: {
  email: string;
  weeklyHours: number;
  learningPreference: string;
}) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [pending, setPending] = useState(false);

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
          weekly_hours: Number(form.get("weekly_hours") ?? 10),
          learning_preference: String(form.get("learning_preference") ?? "project_based"),
        }),
      });
      setSaved(true);
      router.refresh();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not save preferences");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="space-y-6">
      <section className="rounded-3xl border border-line bg-card p-5">
        <h2 className="font-semibold text-ink">Account</h2>
        <p className="mt-1 text-sm text-muted">{email}</p>
      </section>
      <form onSubmit={onSubmit} className="space-y-4 rounded-3xl border border-line bg-card p-5">
        <h2 className="font-semibold text-ink">Preferences</h2>
        <div>
          <Label htmlFor="weekly_hours">Weekly learning hours</Label>
          <Input id="weekly_hours" name="weekly_hours" type="number" min={1} max={40} defaultValue={weeklyHours} />
        </div>
        <div>
          <Label htmlFor="learning_preference">Learning preference</Label>
          <Select id="learning_preference" name="learning_preference" defaultValue={learningPreference}>
            {LEARNING_PREFERENCES.map((preference) => (
              <option key={preference} value={preference}>{PREFERENCE_LABELS[preference]}</option>
            ))}
          </Select>
        </div>
        {error ? <p className="text-sm text-danger">{error}</p> : null}
        {saved ? <p className="text-sm text-success">Preferences saved.</p> : null}
        <Button type="submit" disabled={pending}>{pending ? "Saving…" : "Save preferences"}</Button>
      </form>
      <section className="rounded-3xl border border-line bg-card p-5">
        <h2 className="font-semibold text-ink">Subscription</h2>
        <p className="mt-1 text-sm leading-6 text-muted">
          You are on the free beta. AI resume calls are limited per hour, and roadmap math does not spend model credits.
        </p>
      </section>
    </div>
  );
}
