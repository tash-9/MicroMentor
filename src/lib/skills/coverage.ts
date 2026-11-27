import type { Priority } from "@/types/career";

export type RequirementScore = {
  importance: number;
  requiredProficiency: number;
  userProficiency: number;
};

/**
 * Weighted coverage:
 * sum(importance * min(user / required, 1)) / sum(importance) * 100
 */
export function skillCoverage(items: RequirementScore[]): number {
  const weight = items.reduce((sum, item) => sum + Math.max(item.importance, 0), 0);
  if (weight <= 0) return 0;
  const scored = items.reduce((sum, item) => {
    const required = Math.max(item.requiredProficiency, 1);
    const ratio = Math.min(Math.max(item.userProficiency, 0) / required, 1);
    return sum + Math.max(item.importance, 0) * ratio;
  }, 0);
  return Math.round((scored / weight) * 100);
}

export function gapPriority(item: RequirementScore): Priority {
  const required = Math.max(item.requiredProficiency, 1);
  const ratio = Math.max(item.userProficiency, 0) / required;
  if (ratio >= 1) return "low";
  if (item.importance >= 4 && ratio < 0.75) return "high";
  if (item.importance >= 3) return "medium";
  return "low";
}

export function readinessLabel(coverage: number): string {
  if (coverage >= 85) return "Strong coverage";
  if (coverage >= 70) return "Nearly ready to apply";
  if (coverage >= 40) return "Building toward the role";
  return "Early in this role";
}

const PRIORITY_RANK: Record<Priority, number> = { high: 0, medium: 1, low: 2 };

export function comparePriority(a: Priority, b: Priority) {
  return PRIORITY_RANK[a] - PRIORITY_RANK[b];
}
