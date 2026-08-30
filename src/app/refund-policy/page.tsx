import type { Metadata } from "next";
import { APP_NAME } from "@/lib/config/platform";
import { CANCELLATION_POLICY } from "@/lib/config/cancellation";

export const metadata: Metadata = { title: "Refund Policy" };

export default function RefundPolicyPage() {
  const latePct = Math.round(CANCELLATION_POLICY.lateRefundBps / 100);
  return (
    <article className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <h1 className="font-display text-3xl text-ink">Refund Policy</h1>
      <p className="mt-4 text-sm text-muted">Last updated: August 30, 2026</p>
      <div className="mt-8 space-y-4 text-sm leading-relaxed text-foreground/90">
        <p>
          {APP_NAME} aims for fair cancellations for both customers and experts. Unless otherwise stated on a booking,
          the following applies:
        </p>
        <ul className="list-disc space-y-2 pl-5">
          <li>
            Full refund if cancelled at least {CANCELLATION_POLICY.fullRefundHours} hours before the session start time.
          </li>
          <li>
            Partial refund of {latePct}% if cancelled less than {CANCELLATION_POLICY.fullRefundHours} hours before start.
          </li>
          <li>No refund after the session has started{CANCELLATION_POLICY.allowCancelAfterStart ? "" : " (cancellation not allowed)"}.</li>
        </ul>
        <p>
          Expert no-shows and clear service failures may be eligible for a full refund at {APP_NAME}&apos;s discretion.
          Refunds are issued to the original payment method via Stripe and may take several business days to appear.
        </p>
      </div>
    </article>
  );
}
