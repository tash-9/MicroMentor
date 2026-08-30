"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/providers";

const STATUSES = ["DRAFT", "PENDING_REVIEW", "ACTIVE", "SUSPENDED", "INACTIVE"] as const;

export function ExpertStatusActions({ expertId, current }: { expertId: string; current: string }) {
  const [status, setStatus] = useState(current);
  const [busy, setBusy] = useState(false);
  const { toast } = useToast();
  const router = useRouter();

  async function save() {
    setBusy(true);
    try {
      const res = await fetch(`/api/admin/experts/${expertId}/status`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Failed");
      toast("Status updated", "success");
      router.refresh();
    } catch (e) {
      toast(e instanceof Error ? e.message : "Failed", "error");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex items-center gap-2">
      <select
        className="h-9 rounded-lg border border-line bg-card px-2 text-sm"
        value={status}
        onChange={(e) => setStatus(e.target.value)}
      >
        {STATUSES.map((s) => (
          <option key={s} value={s}>
            {s}
          </option>
        ))}
      </select>
      <Button size="sm" disabled={busy || status === current} onClick={save}>
        Update
      </Button>
    </div>
  );
}
