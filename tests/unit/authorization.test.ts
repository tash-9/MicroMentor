import { UserRole, type User } from "@prisma/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@clerk/nextjs/server", () => ({
  currentUser: vi.fn(),
}));

vi.mock("@/lib/db", () => ({
  prisma: {
    user: { findUnique: vi.fn(), upsert: vi.fn(), update: vi.fn() },
  },
}));

describe("isAdmin", () => {
  beforeEach(() => {
    vi.resetModules();
    vi.stubEnv("ADMIN_CLERK_USER_IDS", "admin_clerk_1, admin_clerk_2");
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("returns true for ADMIN role", async () => {
    const { isAdmin } = await import("@/lib/auth");
    const user = {
      id: "u1",
      clerkId: "user_x",
      role: UserRole.ADMIN,
    } as User;
    expect(isAdmin(user)).toBe(true);
  });

  it("returns true when clerkId is in ADMIN_CLERK_USER_IDS", async () => {
    const { isAdmin } = await import("@/lib/auth");
    const user = {
      id: "u2",
      clerkId: "admin_clerk_1",
      role: UserRole.CUSTOMER,
    } as User;
    expect(isAdmin(user)).toBe(true);
  });

  it("returns false for ordinary customers", async () => {
    const { isAdmin } = await import("@/lib/auth");
    const user = {
      id: "u3",
      clerkId: "customer_1",
      role: UserRole.CUSTOMER,
    } as User;
    expect(isAdmin(user)).toBe(false);
  });
});
