import { Prisma } from "@prisma/client";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type Stripe from "stripe";

const webhookEventCreate = vi.fn();
const bookingFindUnique = vi.fn();

vi.mock("@/lib/db", () => ({
  prisma: {
    webhookEvent: { create: webhookEventCreate },
    booking: { findUnique: bookingFindUnique },
    payment: { upsert: vi.fn(), findFirst: vi.fn(), update: vi.fn() },
    expertProfile: { updateMany: vi.fn() },
    $transaction: vi.fn(),
  },
}));

vi.mock("@/lib/email", () => ({
  sendBookingCancelled: vi.fn(),
  sendCustomerBookingConfirmation: vi.fn(),
  sendExpertBookingNotification: vi.fn(),
  sendPaymentFailed: vi.fn(),
}));

vi.mock("@/lib/booking/engine", () => ({
  attachMeetingLink: vi.fn(),
}));

vi.mock("@/lib/observability/sentry", () => ({
  captureServerException: vi.fn(),
}));

describe("stripe webhook idempotency", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("claims a new event and processes it", async () => {
    webhookEventCreate.mockResolvedValueOnce({ id: "we_1" });
    const { handleStripeEvent } = await import("@/lib/stripe/webhooks");

    const event = {
      id: "evt_new_1",
      type: "checkout.session.expired",
      data: { object: { id: "cs_1", metadata: {}, client_reference_id: null } },
    } as unknown as Stripe.Event;

    bookingFindUnique.mockResolvedValueOnce(null);

    const result = await handleStripeEvent(event);
    expect(result).toEqual({ duplicate: false });
    expect(webhookEventCreate).toHaveBeenCalledWith({
      data: { eventId: "evt_new_1", type: "checkout.session.expired" },
    });
  });

  it("returns duplicate when eventId already exists (P2002)", async () => {
    const conflict = new Prisma.PrismaClientKnownRequestError("Unique constraint", {
      code: "P2002",
      clientVersion: "6.19.3",
    });
    webhookEventCreate.mockRejectedValueOnce(conflict);

    // Re-import after mocks — module may already be cached; clearMocks keeps handlers
    const { handleStripeEvent } = await import("@/lib/stripe/webhooks");

    const event = {
      id: "evt_dup_1",
      type: "checkout.session.completed",
      data: { object: { id: "cs_2" } },
    } as unknown as Stripe.Event;

    const result = await handleStripeEvent(event);
    expect(result).toEqual({ duplicate: true });
    expect(bookingFindUnique).not.toHaveBeenCalled();
  });
});
