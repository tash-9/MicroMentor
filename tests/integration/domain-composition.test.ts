import { describe, expect, it } from "vitest";
import { calculatePlatformFee } from "@/lib/money";
import { canTransition } from "@/lib/booking/transitions";
import { BookingStatus } from "@prisma/client";
import { evaluateCancellation } from "@/lib/config/cancellation";

/**
 * Lightweight integration-style checks that compose pure domain modules.
 * Skips only when a live DATABASE_URL-backed suite is required elsewhere.
 */
const hasDatabase = Boolean(process.env.DATABASE_URL);

describe("booking fee + policy composition", () => {
  it("platform fee and cancellation refund compose on a sample booking amount", () => {
    const amountMinor = 10_000;
    const { platformFeeMinor, expertAmountMinor } = calculatePlatformFee(amountMinor, 1500);
    expect(platformFeeMinor + expertAmountMinor).toBe(amountMinor);

    const startAt = new Date(Date.now() + 48 * 60 * 60 * 1000);
    const { refundBps } = evaluateCancellation(startAt, new Date());
    expect(refundBps).toBe(10_000);

    expect(canTransition(BookingStatus.PENDING_PAYMENT, BookingStatus.CONFIRMED)).toBe(true);
  });
});

describe.runIf(hasDatabase)("database-backed integration", () => {
  it("placeholder — connect with DATABASE_URL for prisma integration suites", async () => {
    expect(process.env.DATABASE_URL).toBeTruthy();
  });
});

describe.runIf(!hasDatabase)("database skipped", () => {
  it("skips live DB tests when DATABASE_URL is unset", () => {
    expect(hasDatabase).toBe(false);
  });
});
