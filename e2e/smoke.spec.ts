import { expect, test } from "@playwright/test";

test("home page explains the five career questions", async ({ page }) => {
  const response = await page.goto("/");
  expect(response?.ok()).toBeTruthy();
  await expect(page.getByRole("heading", { name: /know what to learn/i })).toBeVisible();
  await expect(page.getByText("What skills am I missing for my target role?")).toBeVisible();
});

test("register page is available", async ({ page }) => {
  const response = await page.goto("/register");
  expect(response?.ok()).toBeTruthy();
  await expect(page.getByRole("heading", { name: /create your account/i })).toBeVisible();
});
