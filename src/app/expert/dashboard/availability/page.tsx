"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input, Label, Select } from "@/components/ui/input";
import { useToast } from "@/components/providers";

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

type WindowRow = { weekday: number; start: string; end: string };

export default function ExpertAvailabilityPage() {
  const { toast } = useToast();
  const [busy, setBusy] = useState(false);
  const [timezone, setTimezone] = useState("America/New_York");
  const [windows, setWindows] = useState<WindowRow[]>([{ weekday: 1, start: "09:00", end: "17:00" }]);

  useEffect(() => {
    fetch("/api/expert/profile")
      .then((r) => r.json())
      .then((data) => {
        const e = data.expert;
        if (!e) return;
        setTimezone(e.timezone ?? "UTC");
        if (e.availability?.length) {
          setWindows(
            e.availability.map((w: { weekday: number; startMinutes: number; endMinutes: number }) => ({
              weekday: w.weekday,
              start: minsToTime(w.startMinutes),
              end: minsToTime(w.endMinutes),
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
      const res = await fetch("/api/expert/availability", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          windows: windows.map((w) => ({
            weekday: w.weekday,
            startMinutes: timeToMins(w.start),
            endMinutes: timeToMins(w.end),
            timezone,
          })),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Save failed");
      toast("Availability saved", "success");
    } catch (err) {
      toast(err instanceof Error ? err.message : "Save failed", "error");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={save} className="max-w-xl space-y-4">
      <h2 className="font-display text-xl text-ink">Availability</h2>
      <div>
        <Label htmlFor="tz">Timezone</Label>
        <Input id="tz" value={timezone} onChange={(e) => setTimezone(e.target.value)} />
      </div>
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
      <Button type="button" variant="outline" onClick={() => setWindows([...windows, { weekday: 2, start: "10:00", end: "14:00" }])}>
        Add window
      </Button>
      <Button type="submit" disabled={busy}>
        Save availability
      </Button>
    </form>
  );
}

function timeToMins(v: string) {
  const [h, m] = v.split(":").map(Number);
  return h * 60 + m;
}
function minsToTime(m: number) {
  return `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
}
