const ALLOWED_DURATIONS = [15, 30, 45] as const;
export type AllowedDuration = (typeof ALLOWED_DURATIONS)[number];

export function isAllowedDuration(value: number): value is AllowedDuration {
  return (ALLOWED_DURATIONS as readonly number[]).includes(value);
}

export { ALLOWED_DURATIONS };
