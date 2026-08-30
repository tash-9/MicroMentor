export type Interval = { startAt: Date; endAt: Date };

export function intervalsOverlap(a: Interval, b: Interval): boolean {
  return a.startAt.getTime() < b.endAt.getTime() && b.startAt.getTime() < a.endAt.getTime();
}

export function hasOverlappingInterval(candidate: Interval, existing: Interval[]): boolean {
  return existing.some((item) => intervalsOverlap(candidate, item));
}
