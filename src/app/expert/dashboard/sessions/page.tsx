"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input, Label, Select } from "@/components/ui/input";
import { useToast } from "@/components/providers";
import { ALLOWED_DURATIONS } from "@/lib/sessions/durations";

type SessionRow = {
  title: string;
  description: string;
  durationMinutes: number;
  price: string;
};

export default function ExpertSessionsPage() {
  const { toast } = useToast();
  const [busy, setBusy] = useState(false);
  const [sessions, setSessions] = useState<SessionRow[]>([
    { title: "Quick consult", description: "", durationMinutes: 15, price: "49" },
  ]);

  useEffect(() => {
    fetch("/api/expert/profile")
      .then((r) => r.json())
      .then((data) => {
        const list = data.expert?.sessionTypes ?? [];
        if (list.length) {
          setSessions(
            list.map((s: { title: string; description: string | null; durationMinutes: number; priceMinor: number }) => ({
              title: s.title,
              description: s.description ?? "",
              durationMinutes: s.durationMinutes,
              price: String(s.priceMinor / 100),
            })),
          );
        }
      })
      .catch(() => {});
  }, []);

  async function save(e: React.FormEvent) {
    e.preventDefault();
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
            priceMinor: Math.round(Number.parseFloat(s.price) * 100),
            currency: "usd",
          })),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Save failed");
      toast("Sessions updated", "success");
    } catch (err) {
      toast(err instanceof Error ? err.message : "Save failed", "error");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={save} className="max-w-xl space-y-4">
      <h2 className="font-display text-xl text-ink">Session types</h2>
      {sessions.map((s, idx) => (
        <div key={idx} className="space-y-2 rounded-xl border border-line p-3">
          <Label>Title</Label>
          <Input
            value={s.title}
            onChange={(e) => {
              const next = [...sessions];
              next[idx] = { ...s, title: e.target.value };
              setSessions(next);
            }}
          />
          <div className="grid grid-cols-2 gap-2">
            <div>
              <Label>Duration</Label>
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
            </div>
            <div>
              <Label>Price (USD)</Label>
              <Input
                value={s.price}
                onChange={(e) => {
                  const next = [...sessions];
                  next[idx] = { ...s, price: e.target.value };
                  setSessions(next);
                }}
              />
            </div>
          </div>
          <Input
            placeholder="Description"
            value={s.description}
            onChange={(e) => {
              const next = [...sessions];
              next[idx] = { ...s, description: e.target.value };
              setSessions(next);
            }}
          />
        </div>
      ))}
      <Button
        type="button"
        variant="outline"
        onClick={() => setSessions([...sessions, { title: "New session", description: "", durationMinutes: 30, price: "79" }])}
      >
        Add session
      </Button>
      <Button type="submit" disabled={busy}>
        Save sessions
      </Button>
    </form>
  );
}
