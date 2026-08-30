import { BookingStatus } from "@prisma/client";

const ALLOWED: Record<BookingStatus, BookingStatus[]> = {
  PENDING_PAYMENT: ["CONFIRMED", "PAYMENT_FAILED", "CANCELLED"],
  CONFIRMED: ["CANCELLED", "COMPLETED", "REFUNDED", "NO_SHOW"],
  PAYMENT_FAILED: ["CANCELLED"],
  CANCELLED: [],
  COMPLETED: ["REFUNDED"],
  REFUNDED: [],
  NO_SHOW: ["REFUNDED"],
};

export function canTransition(from: BookingStatus, to: BookingStatus): boolean {
  return ALLOWED[from].includes(to);
}

export function assertTransition(from: BookingStatus, to: BookingStatus) {
  if (!canTransition(from, to)) {
    throw new Error(`Illegal booking transition ${from} → ${to}`);
  }
}
