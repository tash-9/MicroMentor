import { describe, expect, it } from "vitest";
import {
  evaluateCancellation,
  refundAmountMinor,
  type CancellationPolicy,
} from "@/lib/config/cancellation";

const policy: CancellationPolicy = {
  fullRefundHours: 24,
  lateRefundBps: 5000,
  allowCancelAfterStart: false,
};

describe("evaluateCancellation", () => {
  const startAt = new Date("2026-06-01T18:00:00.000Z");

  it("full refund when >= 24h before start", () => {
    const now = new Date("2026-05-31T17:00:00.000Z");
    expect(evaluateCancellation(startAt, now, policy)).toEqual({
      outcome: "full_refund",
      refundBps: 10_000,
    });
  });

  it("partial refund inside the full-refund window", () => {
    const now = new Date("2026-06-01T12:00:00.000Z");
    expect(evaluateCancellation(startAt, now, policy)).toEqual({
      outcome: "partial_refund",
      refundBps: 5000,
    });
  });

  it("no refund after start when policy disallows", () => {
    const now = new Date("2026-06-01T19:00:00.000Z");
    expect(evaluateCancellation(startAt, now, policy)).toEqual({
      outcome: "no_refund",
      refundBps: 0,
    });
  });
});

describe("refundAmountMinor", () => {
  it("computes refund from bps", () => {
    expect(refundAmountMinor(10_000, 5000)).toBe(5000);
    expect(refundAmountMinor(999, 5000)).toBe(499);
  });

  it("rejects invalid inputs", () => {
    expect(() => refundAmountMinor(-1, 1000)).toThrow();
    expect(() => refundAmountMinor(100, 10_001)).toThrow();
  });
});
