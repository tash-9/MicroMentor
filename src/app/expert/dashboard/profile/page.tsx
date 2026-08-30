"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input, Label, Textarea } from "@/components/ui/input";
import { useToast } from "@/components/providers";

export default function ExpertProfilePage() {
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [headline, setHeadline] = useState("");
  const [biography, setBiography] = useState("");
  const [experience, setExperience] = useState("");
  const [timezone, setTimezone] = useState("UTC");
  const [meetingUrl, setMeetingUrl] = useState("");
  const [skills, setSkills] = useState("");

  useEffect(() => {
    fetch("/api/expert/profile")
      .then((r) => r.json())
      .then((data) => {
        const e = data.expert;
        if (!e) return;
        setHeadline(e.headline ?? "");
        setBiography(e.biography ?? "");
        setExperience(e.experience ?? "");
        setTimezone(e.timezone ?? "UTC");
        setMeetingUrl(e.meetingUrl ?? "");
        setSkills((e.skills ?? []).map((s: { name: string }) => s.name).join(", "));
      })
      .finally(() => setLoading(false));
  }, []);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await fetch("/api/expert/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          headline,
          biography,
          experience,
          timezone,
          meetingUrl,
          skills: skills
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Save failed");
      toast("Profile saved", "success");
    } catch (err) {
      toast(err instanceof Error ? err.message : "Save failed", "error");
    } finally {
      setBusy(false);
    }
  }

  if (loading) return <p className="text-sm text-muted">Loading…</p>;

  return (
    <form onSubmit={save} className="max-w-xl space-y-4">
      <h2 className="font-display text-xl text-ink">Profile</h2>
      <div>
        <Label htmlFor="headline">Headline</Label>
        <Input id="headline" value={headline} onChange={(e) => setHeadline(e.target.value)} />
      </div>
      <div>
        <Label htmlFor="bio">Biography</Label>
        <Textarea id="bio" value={biography} onChange={(e) => setBiography(e.target.value)} />
      </div>
      <div>
        <Label htmlFor="exp">Experience</Label>
        <Textarea id="exp" value={experience} onChange={(e) => setExperience(e.target.value)} />
      </div>
      <div>
        <Label htmlFor="skills">Skills</Label>
        <Input id="skills" value={skills} onChange={(e) => setSkills(e.target.value)} />
      </div>
      <div>
        <Label htmlFor="tz">Timezone</Label>
        <Input id="tz" value={timezone} onChange={(e) => setTimezone(e.target.value)} />
      </div>
      <div>
        <Label htmlFor="meet">Default meeting URL</Label>
        <Input id="meet" value={meetingUrl} onChange={(e) => setMeetingUrl(e.target.value)} />
      </div>
      <Button type="submit" disabled={busy}>
        Save
      </Button>
    </form>
  );
}
