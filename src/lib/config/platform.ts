/**
 * Server-side platform configuration.
 * Never import fee values into client components for charge calculation.
 */
export const PLATFORM_FEE_BPS = Number.parseInt(
  process.env.PLATFORM_FEE_BPS ?? "1500",
  10,
);

export const DEFAULT_CURRENCY = "usd";

export const CHECKOUT_TTL_SECONDS = 30 * 60;

export const ADMIN_CLERK_USER_IDS = (process.env.ADMIN_CLERK_USER_IDS ?? "")
  .split(",")
  .map((id) => id.trim())
  .filter(Boolean);

export const APP_NAME = "MicroMentor";
export const APP_URL = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
