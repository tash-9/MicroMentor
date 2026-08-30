import { test, expect } from "@playwright/test";

/**
 * Smoke tests for public routes. Auth-heavy flows are skipped without credentials.
 */
test.describe("public smoke", () => {
  test("home page loads", async ({ page }) => {
    const response = await page.goto("/");
    expect(response?.ok() || response?.status() === 200).toBeTruthy();
    await expect(page.locator("body")).toBeVisible();
  });

  test("explore page loads", async ({ page }) => {
    const response = await page.goto("/explore");
    expect(response?.ok() || response?.status() === 200).toBeTruthy();
    await expect(page.getByRole("heading", { name: /explore/i })).toBeVisible();
  });
});

test.describe("auth-gated flows", () => {
  test.skip(!process.env.E2E_CLERK_USER_EMAIL, "requires E2E_CLERK_USER_EMAIL");

  test("placeholder — sign-in flows need Clerk test credentials", async () => {
    expect(process.env.E2E_CLERK_USER_EMAIL).toBeTruthy();
  });
});
