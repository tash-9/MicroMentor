export type CancellationOutcome = "full_refund" | "partial_refund" | "no_refund";

export type CancellationPolicy = {
  fullRefundHours: number;
  lateRefundBps: number;
  allowCancelAfterStart: boolean;
};

/**
 * Single source of truth for cancellation refunds.
 * Defaults: full refund >24h before start; 50% inside 24h; none after start.
 */
export const CANCELLATION_POLICY: CancellationPolicy = {
  fullRefundHours: Number.parseInt(process.env.CANCEL_FULL_REFUND_HOURS ?? "24", 10),
  lateRefundBps: Number.parseInt(process.env.CANCEL_LATE_REFUND_BPS ?? "5000", 10),
  allowCancelAfterStart: false,
};

export function evaluateCancellation(
  startAt: Date,
  now: Date = new Date(),
  policy: CancellationPolicy = CANCELLATION_POLICY,
): { outcome: CancellationOutcome; refundBps: number } {
  if (now.getTime() >= startAt.getTime()) {
    if (!policy.allowCancelAfterStart) {
      return { outcome: "no_refund", refundBps: 0 };
    }
  }

  const hoursUntil = (startAt.getTime() - now.getTime()) / (1000 * 60 * 60);
  if (hoursUntil >= policy.fullRefundHours) {
    return { outcome: "full_refund", refundBps: 10_000 };
  }
  if (hoursUntil > 0) {
    return { outcome: "partial_refund", refundBps: policy.lateRefundBps };
  }
  return { outcome: "no_refund", refundBps: 0 };
}

export function refundAmountMinor(amountMinor: number, refundBps: number): number {
  if (!Number.isInteger(amountMinor) || amountMinor < 0) {
    throw new Error("amountMinor must be a non-negative integer");
  }
  if (!Number.isInteger(refundBps) || refundBps < 0 || refundBps > 10_000) {
    throw new Error("refundBps must be 0–10000");
  }
  return Math.floor((amountMinor * refundBps) / 10_000);
}
