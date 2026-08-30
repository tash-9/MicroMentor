import { BookingStatus } from "@prisma/client";
import { describe, expect, it } from "vitest";
import { assertTransition, canTransition } from "@/lib/booking/transitions";

describe("booking transitions", () => {
  it("allows pending payment to confirmed / failed / cancelled", () => {
    expect(canTransition(BookingStatus.PENDING_PAYMENT, BookingStatus.CONFIRMED)).toBe(true);
    expect(canTransition(BookingStatus.PENDING_PAYMENT, BookingStatus.PAYMENT_FAILED)).toBe(true);
    expect(canTransition(BookingStatus.PENDING_PAYMENT, BookingStatus.CANCELLED)).toBe(true);
    expect(canTransition(BookingStatus.PENDING_PAYMENT, BookingStatus.COMPLETED)).toBe(false);
  });

  it("allows confirmed to terminal-ish statuses", () => {
    expect(canTransition(BookingStatus.CONFIRMED, BookingStatus.CANCELLED)).toBe(true);
    expect(canTransition(BookingStatus.CONFIRMED, BookingStatus.COMPLETED)).toBe(true);
    expect(canTransition(BookingStatus.CONFIRMED, BookingStatus.REFUNDED)).toBe(true);
    expect(canTransition(BookingStatus.CONFIRMED, BookingStatus.NO_SHOW)).toBe(true);
    expect(canTransition(BookingStatus.CONFIRMED, BookingStatus.PENDING_PAYMENT)).toBe(false);
  });

  it("treats cancelled and refunded as terminal", () => {
    expect(canTransition(BookingStatus.CANCELLED, BookingStatus.CONFIRMED)).toBe(false);
    expect(canTransition(BookingStatus.REFUNDED, BookingStatus.COMPLETED)).toBe(false);
  });

  it("assertTransition throws on illegal moves", () => {
    expect(() =>
      assertTransition(BookingStatus.COMPLETED, BookingStatus.CONFIRMED),
    ).toThrow(/Illegal booking transition/);
  });
});
