"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/providers";

export function RefundPaymentButton({ paymentId }: { paymentId: string }) {
  const [busy, setBusy] = useState(false);
  const { toast } = useToast();
  const router = useRouter();

  async function refund() {
    if (!confirm("Refund this payment?")) return;
    setBusy(true);
    try {
      const res = await fetch(`/api/admin/payments/${paymentId}/refund`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({}),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Refund failed");
      toast("Refund initiated", "success");
      router.refresh();
    } catch (e) {
      toast(e instanceof Error ? e.message : "Refund failed", "error");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Button size="sm" variant="danger" disabled={busy} onClick={refund}>
      Refund
    </Button>
  );
}
