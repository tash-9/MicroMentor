"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/providers";

export default function ExpertStripePage() {
  const { toast } = useToast();
  const [busy, setBusy] = useState(false);
  const [ready, setReady] = useState<boolean | null>(null);

  async function onboard() {
    setBusy(true);
    try {
      const res = await fetch("/api/connect/onboard", { method: "POST" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Failed");
      if (data.url) window.location.href = data.url;
    } catch (e) {
      toast(e instanceof Error ? e.message : "Failed", "error");
    } finally {
      setBusy(false);
    }
  }

  async function refresh() {
    setBusy(true);
    try {
      const res = await fetch("/api/connect/status", { method: "POST" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Failed");
      setReady(Boolean(data.ready));
      toast(data.ready ? "Payouts ready" : "Still incomplete", data.ready ? "success" : "error");
    } catch (e) {
      toast(e instanceof Error ? e.message : "Failed", "error");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="max-w-lg space-y-4">
      <h2 className="font-display text-xl text-ink">Stripe Connect</h2>
      <p className="text-sm text-muted">
        Connect your Stripe account to receive payouts after sessions. Status:{" "}
        <span className="font-medium text-ink">{ready === null ? "Unknown" : ready ? "Ready" : "Not ready"}</span>
      </p>
      <div className="flex flex-wrap gap-2">
        <Button disabled={busy} onClick={onboard}>
          Open Stripe onboarding
        </Button>
        <Button variant="outline" disabled={busy} onClick={refresh}>
          Refresh status
        </Button>
      </div>
    </div>
  );
}
