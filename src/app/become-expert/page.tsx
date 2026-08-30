"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Show, SignInButton } from "@clerk/nextjs";
import { Button } from "@/components/ui/button";
import { Input, Label, Select, Textarea } from "@/components/ui/input";
import { useToast } from "@/components/providers";
import { ALLOWED_DURATIONS } from "@/lib/sessions/durations";

const STEPS = ["Profile", "Bio & skills", "Sessions", "Availability", "Stripe", "Publish"] as const;

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

type ExpertPayload = {
  id: string;
  username: string;
  headline: string | null;
  biography: string | null;
  experience: string | null;
  timezone: string;
  stripePayoutsReady: boolean;
  skills: { name: string }[];
  sessionTypes: {
    title: string;
    description: string | null;
    durationMinutes: number;
    priceMinor: number;
    currency: string;
  }[];
  availability: { weekday: number; startMinutes: number; endMinutes: number; timezone: string }[];
};

function dollarsToMinor(value: string) {
  const n = Number.parseFloat(value);
  if (!Number.isFinite(n) || n <= 0) return 0;
  return Math.round(n * 100);
}

export default function BecomeExpertPage() {
  const { toast } = useToast();
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  const [username, setUsername] = useState("");
  const [headline, setHeadline] = useState("");
  const [timezone, setTimezone] = useState("America/New_York");
  const [biography, setBiography] = useState("");
  const [experience, setExperience] = useState("");
  const [skills, setSkills] = useState("");
  const [sessions, setSessions] = useState([
    { title: "Quick consult", durationMinutes: 15, price: "49", description: "" },
    { title: "Deep dive", durationMinutes: 30, price: "99", description: "" },
  ]);
  const [windows, setWindows] = useState([
    { weekday: 1, start: "09:00", end: "12:00" },
    { weekday: 3, start: "13:00", end: "17:00" },
  ]);
  const [stripeReady, setStripeReady] = useState(false);

  useEffect(() => {
    fetch("/api/expert/profile")
      .then(async (res) => {
        if (res.status === 401) return null;
        const data = await res.json();
        return data.expert as ExpertPayload | null;
      })
      .then((expert) => {
        if (!expert) return;
        setUsername(expert.username);
        setHeadline(expert.headline ?? "");
        setTimezone(expert.timezone);
        setBiography(expert.biography ?? "");
        setExperience(expert.experience ?? "");
        setSkills(expert.skills.map((s) => s.name).join(", "));
        setStripeReady(expert.stripePayoutsReady);
        if (expert.sessionTypes.length) {
          setSessions(
            expert.sessionTypes.map((s) => ({
              title: s.title,
              durationMinutes: s.durationMinutes,
              price: String(s.priceMinor / 100),
              description: s.description ?? "",
            })),
          );
        }
        if (expert.availability.length) {
          setWindows(
            expert.availability.map((w) => ({
              weekday: w.weekday,
              start: minutesToTime(w.startMinutes),
              end: minutesToTime(w.endMinutes),
            })),
          );
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  async function saveProfile() {
    setBusy(true);
    try {
      const existing = await fetch("/api/expert/profile").then((r) => r.json());
      if (!existing.expert) {
        const res = await fetch("/api/expert/profile", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ username, headline, timezone }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error ?? "Failed to create profile");
      } else {
        const res = await fetch("/api/expert/profile", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ headline, timezone }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error ?? "Failed to update profile");
      }
      setStep(1);
    } catch (e) {
      toast(e instanceof Error ? e.message : "Error", "error");
    } finally {
      setBusy(false);
    }
  }

  async function saveBio() {
    setBusy(true);
    try {
      const res = await fetch("/api/expert/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          biography,
          experience,
          skills: skills
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean),
          onboardingStep: "SESSION_TYPES",
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Failed to save");
      setStep(2);
    } catch (e) {
      toast(e instanceof Error ? e.message : "Error", "error");
    } finally {
      setBusy(false);
    }
  }

  async function saveSessions() {
    setBusy(true);
    try {
      const res = await fetch("/api/expert/sessions", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessions: sessions.map((s) => ({
            title: s.title,
            description: s.description || undefined,
            durationMinutes: s.durationMinutes,
            priceMinor: dollarsToMinor(s.price),
            currency: "usd",
          })),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Failed to save sessions");
      setStep(3);
    } catch (e) {
      toast(e instanceof Error ? e.message : "Error", "error");
    } finally {
      setBusy(false);
    }
  }

  async function saveAvailability() {
    setBusy(true);
    try {
      const res = await fetch("/api/expert/availability", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          windows: windows.map((w) => ({
            weekday: w.weekday,
            startMinutes: timeToMinutes(w.start),
            endMinutes: timeToMinutes(w.end),
            timezone,
          })),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Failed to save availability");
      setStep(4);
    } catch (e) {
      toast(e instanceof Error ? e.message : "Error", "error");
    } finally {
      setBusy(false);
    }
  }

  async function startStripe() {
    setBusy(true);
    try {
      const res = await fetch("/api/connect/onboard", { method: "POST" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Stripe onboarding failed");
      if (data.url) window.location.href = data.url;
    } catch (e) {
      toast(e instanceof Error ? e.message : "Error", "error");
    } finally {
      setBusy(false);
    }
  }

  async function refreshStripe() {
    setBusy(true);
    try {
      const res = await fetch("/api/connect/status", { method: "POST" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Could not refresh status");
      setStripeReady(Boolean(data.ready));
      if (data.ready) {
        toast("Payouts ready", "success");
        setStep(5);
      } else {
        toast("Stripe onboarding is not complete yet", "error");
      }
    } catch (e) {
      toast(e instanceof Error ? e.message : "Error", "error");
    } finally {
      setBusy(false);
    }
  }

  async function publish() {
    setBusy(true);
    try {
      const res = await fetch("/api/expert/publish", { method: "POST" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Publish failed");
      toast("Submitted for review", "success");
      router.push("/expert/dashboard");
    } catch (e) {
      toast(e instanceof Error ? e.message : "Error", "error");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6">
      <h1 className="font-display text-3xl text-ink sm:text-4xl">Become an expert</h1>
      <p className="mt-2 text-muted">Share your expertise in short, high-impact sessions.</p>

      <Show when="signed-out">
        <div className="mt-10 rounded-2xl border border-line bg-card p-8 text-center">
          <p className="text-sm text-muted">Sign in to start onboarding.</p>
          <SignInButton mode="modal">
            <Button className="mt-4">Sign in</Button>
          </SignInButton>
        </div>
      </Show>

      <Show when="signed-in">
        {loading ? (
          <p className="mt-10 text-sm text-muted">Loading…</p>
        ) : (
          <>
            <ol className="mt-8 flex flex-wrap gap-2">
              {STEPS.map((label, i) => (
                <li
                  key={label}
                  className={`rounded-lg px-2.5 py-1 text-xs font-medium ${
                    i === step ? "bg-accent text-white" : i < step ? "bg-accent-soft text-teal-900" : "bg-slate-100 text-muted"
                  }`}
                >
                  {label}
                </li>
              ))}
            </ol>

            <div className="mt-8 space-y-4 rounded-2xl border border-line bg-card p-6">
              {step === 0 ? (
                <>
                  <div>
                    <Label htmlFor="username">Username</Label>
                    <Input id="username" value={username} onChange={(e) => setUsername(e.target.value)} placeholder="jane-doe" />
                  </div>
                  <div>
                    <Label htmlFor="headline">Headline</Label>
                    <Input
                      id="headline"
                      value={headline}
                      onChange={(e) => setHeadline(e.target.value)}
                      placeholder="Ex-Stripe PM helping founders ship"
                    />
                  </div>
                  <div>
                    <Label htmlFor="timezone">Timezone</Label>
                    <Input id="timezone" value={timezone} onChange={(e) => setTimezone(e.target.value)} />
                  </div>
                  <Button disabled={busy || !username} onClick={saveProfile}>
                    Continue
                  </Button>
                </>
              ) : null}

              {step === 1 ? (
                <>
                  <div>
                    <Label htmlFor="bio">Biography</Label>
                    <Textarea id="bio" value={biography} onChange={(e) => setBiography(e.target.value)} />
                  </div>
                  <div>
                    <Label htmlFor="exp">Experience</Label>
                    <Textarea id="exp" value={experience} onChange={(e) => setExperience(e.target.value)} />
                  </div>
                  <div>
                    <Label htmlFor="skills">Skills (comma-separated)</Label>
                    <Input id="skills" value={skills} onChange={(e) => setSkills(e.target.value)} />
                  </div>
                  <div className="flex gap-2">
                    <Button variant="outline" onClick={() => setStep(0)}>
                      Back
                    </Button>
                    <Button disabled={busy} onClick={saveBio}>
                      Continue
                    </Button>
                  </div>
                </>
              ) : null}

              {step === 2 ? (
                <>
                  {sessions.map((s, idx) => (
                    <div key={idx} className="grid gap-2 rounded-xl border border-line p-3 sm:grid-cols-2">
                      <Input
                        value={s.title}
                        onChange={(e) => {
                          const next = [...sessions];
                          next[idx] = { ...s, title: e.target.value };
                          setSessions(next);
                        }}
                        placeholder="Title"
                      />
                      <Select
                        value={String(s.durationMinutes)}
                        onChange={(e) => {
                          const next = [...sessions];
                          next[idx] = { ...s, durationMinutes: Number(e.target.value) };
                          setSessions(next);
                        }}
                      >
                        {ALLOWED_DURATIONS.map((d) => (
                          <option key={d} value={d}>
                            {d} min
                          </option>
                        ))}
                      </Select>
                      <Input
                        value={s.price}
                        onChange={(e) => {
                          const next = [...sessions];
                          next[idx] = { ...s, price: e.target.value };
                          setSessions(next);
                        }}
                        placeholder="Price USD"
                      />
                      <Input
                        value={s.description}
                        onChange={(e) => {
                          const next = [...sessions];
                          next[idx] = { ...s, description: e.target.value };
                          setSessions(next);
                        }}
                        placeholder="Description"
                      />
                    </div>
                  ))}
                  <Button
                    variant="outline"
                    type="button"
                    onClick={() =>
                      setSessions([...sessions, { title: "New session", durationMinutes: 30, price: "79", description: "" }])
                    }
                  >
                    Add session
                  </Button>
                  <div className="flex gap-2">
                    <Button variant="outline" onClick={() => setStep(1)}>
                      Back
                    </Button>
                    <Button disabled={busy} onClick={saveSessions}>
                      Continue
                    </Button>
                  </div>
                </>
              ) : null}

              {step === 3 ? (
                <>
                  {windows.map((w, idx) => (
                    <div key={idx} className="grid grid-cols-3 gap-2">
                      <Select
                        value={String(w.weekday)}
                        onChange={(e) => {
                          const next = [...windows];
                          next[idx] = { ...w, weekday: Number(e.target.value) };
                          setWindows(next);
                        }}
                      >
                        {WEEKDAYS.map((d, i) => (
                          <option key={d} value={i}>
                            {d}
                          </option>
                        ))}
                      </Select>
                      <Input
                        type="time"
                        value={w.start}
                        onChange={(e) => {
                          const next = [...windows];
                          next[idx] = { ...w, start: e.target.value };
                          setWindows(next);
                        }}
                      />
                      <Input
                        type="time"
                        value={w.end}
                        onChange={(e) => {
                          const next = [...windows];
                          next[idx] = { ...w, end: e.target.value };
                          setWindows(next);
                        }}
                      />
                    </div>
                  ))}
                  <Button
                    variant="outline"
                    type="button"
                    onClick={() => setWindows([...windows, { weekday: 2, start: "10:00", end: "14:00" }])}
                  >
                    Add window
                  </Button>
                  <div className="flex gap-2">
                    <Button variant="outline" onClick={() => setStep(2)}>
                      Back
                    </Button>
                    <Button disabled={busy} onClick={saveAvailability}>
                      Continue
                    </Button>
                  </div>
                </>
              ) : null}

              {step === 4 ? (
                <>
                  <p className="text-sm text-muted">
                    Connect Stripe to receive payouts. Status:{" "}
                    <span className="font-medium text-ink">{stripeReady ? "Ready" : "Not ready"}</span>
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <Button disabled={busy} onClick={startStripe}>
                      Open Stripe onboarding
                    </Button>
                    <Button variant="outline" disabled={busy} onClick={refreshStripe}>
                      Refresh status
                    </Button>
                    <Button variant="ghost" onClick={() => setStep(3)}>
                      Back
                    </Button>
                    {stripeReady ? (
                      <Button variant="secondary" onClick={() => setStep(5)}>
                        Continue
                      </Button>
                    ) : null}
                  </div>
                </>
              ) : null}

              {step === 5 ? (
                <>
                  <p className="text-sm text-muted">
                    Submit your profile for review. Once approved, you will appear on Explore and can accept bookings.
                  </p>
                  <div className="flex gap-2">
                    <Button variant="outline" onClick={() => setStep(4)}>
                      Back
                    </Button>
                    <Button disabled={busy} onClick={publish}>
                      Submit for review
                    </Button>
                  </div>
                </>
              ) : null}
            </div>
          </>
        )}
      </Show>
    </div>
  );
}

function timeToMinutes(value: string) {
  const [h, m] = value.split(":").map(Number);
  return h * 60 + m;
}

function minutesToTime(minutes: number) {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}
