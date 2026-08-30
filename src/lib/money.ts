const ZERO_DECIMAL = new Set([
  "bif",
  "clp",
  "djf",
  "gnf",
  "jpy",
  "kmf",
  "krw",
  "mga",
  "pyg",
  "rwf",
  "ugx",
  "vnd",
  "vuv",
  "xaf",
  "xof",
  "xpf",
]);

export function normalizeCurrency(currency: string): string {
  return currency.trim().toLowerCase();
}

export function minorUnitsFor(amountMinor: number): number {
  if (!Number.isInteger(amountMinor) || amountMinor < 0) {
    throw new Error("Amount must be a non-negative integer in minor units");
  }
  return amountMinor;
}

export function calculatePlatformFee(
  amountMinor: number,
  feeBps: number,
): { platformFeeMinor: number; expertAmountMinor: number } {
  const amount = minorUnitsFor(amountMinor);
  if (!Number.isInteger(feeBps) || feeBps < 0 || feeBps > 10_000) {
    throw new Error("Platform fee basis points must be an integer between 0 and 10000");
  }
  const platformFeeMinor = Math.floor((amount * feeBps) / 10_000);
  const expertAmountMinor = amount - platformFeeMinor;
  return { platformFeeMinor, expertAmountMinor };
}

export function formatMoney(amountMinor: number, currency: string): string {
  const code = normalizeCurrency(currency);
  const divisor = ZERO_DECIMAL.has(code) ? 1 : 100;
  const value = amountMinor / divisor;
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: code.toUpperCase(),
  }).format(value);
}

export function isZeroDecimalCurrency(currency: string): boolean {
  return ZERO_DECIMAL.has(normalizeCurrency(currency));
}
