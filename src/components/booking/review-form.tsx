"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Textarea, Label } from "@/components/ui/input";
import { useToast } from "@/components/providers";

export function ReviewForm({ bookingId }: { bookingId: string }) {
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [busy, setBusy] = useState(false);
  const { toast } = useToast();
  const router = useRouter();

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ bookingId, rating, comment: comment || undefined }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Review failed");
      toast("Thanks for your review", "success");
      router.refresh();
    } catch (err) {
      toast(err instanceof Error ? err.message : "Review failed", "error");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-3 rounded-2xl border border-line bg-card p-4">
      <div>
        <Label htmlFor="rating">Rating</Label>
        <select
          id="rating"
          className="h-11 w-full rounded-xl border border-line bg-card px-3 text-sm"
          value={rating}
          onChange={(e) => setRating(Number(e.target.value))}
        >
          {[5, 4, 3, 2, 1].map((n) => (
            <option key={n} value={n}>
              {n}
            </option>
          ))}
        </select>
      </div>
      <div>
        <Label htmlFor="comment">Comment (optional)</Label>
        <Textarea id="comment" value={comment} onChange={(e) => setComment(e.target.value)} />
      </div>
      <Button type="submit" disabled={busy}>
        Submit review
      </Button>
    </form>
  );
}
