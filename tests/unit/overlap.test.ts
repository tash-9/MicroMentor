import { describe, expect, it } from "vitest";
import { hasOverlappingInterval, intervalsOverlap } from "@/lib/booking/overlap";

describe("intervalsOverlap", () => {
  const a = {
    startAt: new Date("2026-03-01T10:00:00.000Z"),
    endAt: new Date("2026-03-01T10:30:00.000Z"),
  };

  it("detects partial overlap", () => {
    const b = {
      startAt: new Date("2026-03-01T10:15:00.000Z"),
      endAt: new Date("2026-03-01T10:45:00.000Z"),
    };
    expect(intervalsOverlap(a, b)).toBe(true);
  });

  it("treats adjacent intervals as non-overlapping", () => {
    const b = {
      startAt: new Date("2026-03-01T10:30:00.000Z"),
      endAt: new Date("2026-03-01T11:00:00.000Z"),
    };
    expect(intervalsOverlap(a, b)).toBe(false);
  });

  it("detects containment", () => {
    const b = {
      startAt: new Date("2026-03-01T10:05:00.000Z"),
      endAt: new Date("2026-03-01T10:20:00.000Z"),
    };
    expect(intervalsOverlap(a, b)).toBe(true);
  });
});

describe("hasOverlappingInterval", () => {
  it("returns true when any existing interval overlaps", () => {
    const candidate = {
      startAt: new Date("2026-03-01T12:00:00.000Z"),
      endAt: new Date("2026-03-01T12:30:00.000Z"),
    };
    const existing = [
      {
        startAt: new Date("2026-03-01T09:00:00.000Z"),
        endAt: new Date("2026-03-01T09:30:00.000Z"),
      },
      {
        startAt: new Date("2026-03-01T12:15:00.000Z"),
        endAt: new Date("2026-03-01T12:45:00.000Z"),
      },
    ];
    expect(hasOverlappingInterval(candidate, existing)).toBe(true);
  });

  it("returns false when free", () => {
    const candidate = {
      startAt: new Date("2026-03-01T12:00:00.000Z"),
      endAt: new Date("2026-03-01T12:30:00.000Z"),
    };
    expect(hasOverlappingInterval(candidate, [])).toBe(false);
  });
});
