import { describe, expect, it } from "vitest";
import { calculatePlatformFee, formatMoney, normalizeCurrency } from "@/lib/money";

describe("calculatePlatformFee", () => {
  it("applies fee in basis points with floor rounding", () => {
    expect(calculatePlatformFee(10_000, 1500)).toEqual({
      platformFeeMinor: 1500,
      expertAmountMinor: 8500,
    });
  });

  it("returns zero fee when bps is 0", () => {
    expect(calculatePlatformFee(5000, 0)).toEqual({
      platformFeeMinor: 0,
      expertAmountMinor: 5000,
    });
  });

  it("floors fractional fee amounts", () => {
    // 1001 * 1500 / 10000 = 150.15 → 150
    expect(calculatePlatformFee(1001, 1500)).toEqual({
      platformFeeMinor: 150,
      expertAmountMinor: 851,
    });
  });

  it("rejects invalid amounts and bps", () => {
    expect(() => calculatePlatformFee(-1, 1500)).toThrow();
    expect(() => calculatePlatformFee(100, 10_001)).toThrow();
    expect(() => calculatePlatformFee(1.5, 1500)).toThrow();
  });
});

describe("money helpers", () => {
  it("normalizes currency codes", () => {
    expect(normalizeCurrency(" USD ")).toBe("usd");
  });

  it("formats USD from minor units", () => {
    expect(formatMoney(1999, "usd")).toMatch(/\$19\.99/);
  });
});
