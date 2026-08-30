"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Show, SignInButton } from "@clerk/nextjs";
import { format } from "date-fns";
import { formatMoney } from "@/lib/money";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/providers";

type SessionType = {
  id: string;
  title: string;
  description: string | null;
  durationMinutes: number;
  priceMinor: number;
  currency: string;
};

type Slot = { startAt: string; endAt: string };

export function BookSession({
  username,
  sessionTypes,
}: {
  username: string;
  sessionTypes: SessionType[];
}) {
  const router = useRouter();
  const { toast } = useToast();
  const [sessionTypeId, setSessionTypeId] = useState(sessionTypes[0]?.id ?? "");
  const [slots, setSlots] = useState<Slot[]>([]);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [startAt, setStartAt] = useState<string>("");
  const [submitting, setSubmitting] = useState(false);

  const selected = useMemo(
    () => sessionTypes.find((s) => s.id === sessionTypeId),
    [sessionTypes, sessionTypeId],
  );

  const loadSlots = useCallback(
    async (id: string) => {
      if (!id) return;
      setLoadingSlots(true);
      setStartAt("");
      try {
        const res = await fetch(
          `/api/experts/${encodeURIComponent(username)}/slots?sessionTypeId=${encodeURIComponent(id)}`,
        );
        const data = await res.json();
        if (!res.ok) throw new Error(data.error ?? "Failed to load slots");
        setSlots(data.slots ?? []);
      } catch (err) {
        setSlots([]);
        toast(err instanceof Error ? err.message : "Failed to load slots", "error");
      } finally {
        setLoadingSlots(false);
      }
    },
    [username, toast],
  );

  useEffect(() => {
    if (!sessionTypeId) return;
    const handle = window.setTimeout(() => {
      void loadSlots(sessionTypeId);
    }, 0);
    return () => window.clearTimeout(handle);
  }, [sessionTypeId, loadSlots]);

  function selectSession(id: string) {
    setSessionTypeId(id);
  }

  async function checkout() {
    if (!sessionTypeId || !startAt) return;
    setSubmitting(true);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ expertUsername: username, sessionTypeId, startAt }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Checkout failed");
      if (data.url) {
        window.location.href = data.url;
        return;
      }
      router.push("/checkout/success");
    } catch (err) {
      toast(err instanceof Error ? err.message : "Checkout failed", "error");
    } finally {
      setSubmitting(false);
    }
  }

  if (!sessionTypes.length) {
    return <p className="text-sm text-muted">This expert has no bookable sessions yet.</p>;
  }

  return (
    <div className="space-y-5">
      <div>
        <p className="text-sm font-medium text-ink">Session type</p>
        <div className="mt-2 grid gap-2">
          {sessionTypes.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => selectSession(s.id)}
              className={`rounded-xl border px-3 py-3 text-left transition ${
                sessionTypeId === s.id ? "border-accent bg-accent-soft" : "border-line bg-card hover:border-slate-300"
              }`}
            >
              <div className="flex items-center justify-between gap-3">
                <span className="font-medium text-ink">{s.title}</span>
                <span className="text-sm text-muted">{formatMoney(s.priceMinor, s.currency)}</span>
              </div>
              <p className="mt-1 text-xs text-muted">{s.durationMinutes} minutes</p>
            </button>
          ))}
        </div>
      </div>

      <div>
        <p className="text-sm font-medium text-ink">Available times</p>
        {loadingSlots ? (
          <p className="mt-2 text-sm text-muted">Loading slots…</p>
        ) : slots.length === 0 ? (
          <p className="mt-2 text-sm text-muted">No open slots in the next two weeks.</p>
        ) : (
          <div className="mt-2 grid max-h-64 gap-2 overflow-y-auto sm:grid-cols-2">
            {slots.map((slot) => (
              <button
                key={slot.startAt}
                type="button"
                onClick={() => setStartAt(slot.startAt)}
                className={`rounded-lg border px-3 py-2 text-left text-sm ${
                  startAt === slot.startAt ? "border-accent bg-accent-soft" : "border-line hover:border-slate-300"
                }`}
              >
                {format(new Date(slot.startAt), "EEE, MMM d · h:mm a")}
              </button>
            ))}
          </div>
        )}
      </div>

      {selected ? (
        <p className="text-sm text-muted">
          {selected.durationMinutes} min · {formatMoney(selected.priceMinor, selected.currency)}
        </p>
      ) : null}

      <Show when="signed-in">
        <Button className="w-full" disabled={!startAt || submitting} onClick={checkout}>
          {submitting ? "Redirecting…" : "Book & pay"}
        </Button>
      </Show>
      <Show when="signed-out">
        <SignInButton mode="modal">
          <Button className="w-full" type="button">
            Sign in to book
          </Button>
        </SignInButton>
      </Show>
    </div>
  );
}
