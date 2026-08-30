import { addDays, addMinutes, startOfDay } from "date-fns";
import { fromZonedTime, toZonedTime } from "date-fns-tz";
import { hasOverlappingInterval, type Interval } from "@/lib/booking/overlap";

export type WeeklyWindow = {
  weekday: number;
  startMinutes: number;
  endMinutes: number;
  timezone: string;
};

export type Slot = { startAt: Date; endAt: Date };

function minutesToDate(dayUtcMidnightInTz: Date, minutes: number, timeZone: string): Date {
  const zoned = toZonedTime(dayUtcMidnightInTz, timeZone);
  const year = zoned.getFullYear();
  const month = zoned.getMonth();
  const date = zoned.getDate();
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  const local = new Date(year, month, date, hours, mins, 0, 0);
  return fromZonedTime(local, timeZone);
}

export function generateSlots(input: {
  windows: WeeklyWindow[];
  durationMinutes: number;
  from: Date;
  days: number;
  timeZone: string;
  existing: Interval[];
  timeOff: Interval[];
  now?: Date;
}): Slot[] {
  const now = input.now ?? new Date();
  const slots: Slot[] = [];
  const tz = input.timeZone;

  for (let i = 0; i < input.days; i += 1) {
    const day = addDays(input.from, i);
    const zoned = toZonedTime(day, tz);
    const weekday = zoned.getDay();
    const windows = input.windows.filter((w) => w.weekday === weekday);
    const dayAnchor = fromZonedTime(startOfDay(zoned), tz);

    for (const window of windows) {
      if (window.endMinutes <= window.startMinutes) continue;
      let cursor = minutesToDate(dayAnchor, window.startMinutes, window.timezone || tz);
      const windowEnd = minutesToDate(dayAnchor, window.endMinutes, window.timezone || tz);

      while (addMinutes(cursor, input.durationMinutes) <= windowEnd) {
        const endAt = addMinutes(cursor, input.durationMinutes);
        const candidate = { startAt: cursor, endAt };
        const inPast = endAt.getTime() <= now.getTime() || cursor.getTime() <= now.getTime();
        const blocked =
          inPast ||
          hasOverlappingInterval(candidate, input.existing) ||
          hasOverlappingInterval(candidate, input.timeOff);
        if (!blocked) {
          slots.push(candidate);
        }
        cursor = endAt;
      }
    }
  }

  return slots;
}

export function isWithinWindows(
  startAt: Date,
  durationMinutes: number,
  windows: WeeklyWindow[],
  timeZone: string,
): boolean {
  const zoned = toZonedTime(startAt, timeZone);
  const weekday = zoned.getDay();
  const minutes = zoned.getHours() * 60 + zoned.getMinutes();
  const endMinutes = minutes + durationMinutes;
  return windows.some(
    (w) =>
      w.weekday === weekday &&
      minutes >= w.startMinutes &&
      endMinutes <= w.endMinutes,
  );
}
