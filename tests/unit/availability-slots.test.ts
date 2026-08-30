import { describe, expect, it } from "vitest";
import { generateSlots, isWithinWindows } from "@/lib/availability/slots";

describe("generateSlots", () => {
  const timeZone = "UTC";
  const windows = [
    { weekday: 1, startMinutes: 9 * 60, endMinutes: 11 * 60, timezone: timeZone }, // Monday 09:00–11:00
  ];

  it("generates non-overlapping duration slots inside windows", () => {
    // 2026-03-02 is a Monday
    const from = new Date("2026-03-02T00:00:00.000Z");
    const slots = generateSlots({
      windows,
      durationMinutes: 30,
      from,
      days: 1,
      timeZone,
      existing: [],
      timeOff: [],
      now: new Date("2026-03-01T00:00:00.000Z"),
    });

    expect(slots).toHaveLength(4);
    expect(slots[0].startAt.toISOString()).toBe("2026-03-02T09:00:00.000Z");
    expect(slots[0].endAt.toISOString()).toBe("2026-03-02T09:30:00.000Z");
    expect(slots[3].startAt.toISOString()).toBe("2026-03-02T10:30:00.000Z");
  });

  it("excludes slots that overlap existing bookings", () => {
    const from = new Date("2026-03-02T00:00:00.000Z");
    const slots = generateSlots({
      windows,
      durationMinutes: 30,
      from,
      days: 1,
      timeZone,
      existing: [
        {
          startAt: new Date("2026-03-02T09:30:00.000Z"),
          endAt: new Date("2026-03-02T10:00:00.000Z"),
        },
      ],
      timeOff: [],
      now: new Date("2026-03-01T00:00:00.000Z"),
    });

    expect(slots.map((s) => s.startAt.toISOString())).toEqual([
      "2026-03-02T09:00:00.000Z",
      "2026-03-02T10:00:00.000Z",
      "2026-03-02T10:30:00.000Z",
    ]);
  });

  it("skips past slots relative to now", () => {
    const from = new Date("2026-03-02T00:00:00.000Z");
    const slots = generateSlots({
      windows,
      durationMinutes: 30,
      from,
      days: 1,
      timeZone,
      existing: [],
      timeOff: [],
      now: new Date("2026-03-02T10:00:00.000Z"),
    });

    expect(slots.every((s) => s.startAt.getTime() > new Date("2026-03-02T10:00:00.000Z").getTime())).toBe(
      true,
    );
  });
});

describe("isWithinWindows", () => {
  it("validates start+duration against weekly windows", () => {
    const windows = [
      { weekday: 1, startMinutes: 9 * 60, endMinutes: 12 * 60, timezone: "UTC" },
    ];
    expect(
      isWithinWindows(new Date("2026-03-02T09:00:00.000Z"), 30, windows, "UTC"),
    ).toBe(true);
    expect(
      isWithinWindows(new Date("2026-03-02T11:45:00.000Z"), 30, windows, "UTC"),
    ).toBe(false);
  });
});
