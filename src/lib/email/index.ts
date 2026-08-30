import { Resend } from "resend";
import { prisma } from "@/lib/db";
import { APP_NAME, APP_URL } from "@/lib/config/platform";
import { formatMoney } from "@/lib/money";

/** Without a verified domain, Resend only accepts `onboarding@resend.dev` as the sender. */
const FROM = process.env.RESEND_FROM_EMAIL ?? "MicroMentor <onboarding@resend.dev>";

function getResend() {
  const key = process.env.RESEND_API_KEY;
  if (!key) return null;
  return new Resend(key);
}

function layout(title: string, body: string) {
  return `<!doctype html>
<html>
  <body style="margin:0;background:#f6f7f9;font-family:Georgia,serif;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="padding:32px 16px;">
      <tr>
        <td align="center">
          <table role="presentation" width="560" cellpadding="0" cellspacing="0" style="background:#fff;border-radius:16px;padding:32px;border:1px solid #ece7df;">
            <tr><td style="font-size:13px;letter-spacing:.12em;text-transform:uppercase;color:#8a6d3b;">${APP_NAME}</td></tr>
            <tr><td style="padding-top:12px;font-size:24px;color:#1a1a1a;">${title}</td></tr>
            <tr><td style="padding-top:16px;font-size:16px;line-height:1.6;color:#444;">${body}</td></tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;
}

async function sendOnce(key: string, type: string, to: string, subject: string, html: string, bookingId?: string) {
  try {
    await prisma.emailDispatch.create({
      data: { key, type, recipient: to, bookingId },
    });
  } catch {
    return { skipped: true as const };
  }

  const resend = getResend();
  if (!resend) {
    console.info("[email:dev]", { type, to, subject });
    return { skipped: false as const, simulated: true as const };
  }

  await resend.emails.send({ from: FROM, to, subject, html });
  return { skipped: false as const };
}

export async function sendCustomerBookingConfirmation(input: {
  to: string;
  expertName: string;
  startLabel: string;
  durationMinutes: number;
  amountMinor: number;
  currency: string;
  meetingUrl?: string | null;
  bookingId: string;
}) {
  const body = `Your session with <strong>${input.expertName}</strong> is confirmed for ${input.startLabel} (${input.durationMinutes} minutes).<br/><br/>Amount: ${formatMoney(input.amountMinor, input.currency)}${input.meetingUrl ? `<br/>Join: <a href="${input.meetingUrl}">${input.meetingUrl}</a>` : "<br/>Meeting details will appear in your dashboard."}<br/><br/><a href="${APP_URL}/dashboard">Open dashboard</a>`;
  return sendOnce(
    `booking:${input.bookingId}:customer-confirmed`,
    "customer_booking_confirmation",
    input.to,
    "Your MicroMentor session is confirmed",
    layout("Booking confirmed", body),
    input.bookingId,
  );
}

export async function sendExpertBookingNotification(input: {
  to: string;
  customerName: string;
  startLabel: string;
  durationMinutes: number;
  bookingId: string;
}) {
  const body = `${input.customerName} booked a ${input.durationMinutes}-minute session on ${input.startLabel}.<br/><br/><a href="${APP_URL}/expert/dashboard/bookings">View bookings</a>`;
  return sendOnce(
    `booking:${input.bookingId}:expert-notified`,
    "expert_booking_notification",
    input.to,
    "New MicroMentor booking",
    layout("New booking", body),
    input.bookingId,
  );
}

export async function sendPaymentFailed(input: { to: string; bookingId: string }) {
  return sendOnce(
    `booking:${input.bookingId}:payment-failed`,
    "payment_failed",
    input.to,
    "Payment unsuccessful",
    layout("Payment unsuccessful", `We could not complete payment for your session. You can try booking again from <a href="${APP_URL}/explore">Explore</a>.`),
    input.bookingId,
  );
}

export async function sendBookingCancelled(input: {
  to: string;
  bookingId: string;
  role: "customer" | "expert";
}) {
  return sendOnce(
    `booking:${input.bookingId}:cancelled:${input.role}`,
    "booking_cancelled",
    input.to,
    "Booking cancelled",
    layout("Booking cancelled", "This consultation has been cancelled. If a refund is due, it will be processed according to the refund policy."),
    input.bookingId,
  );
}

export async function sendReminder(input: {
  to: string;
  bookingId: string;
  kind: "24h" | "1h";
  startLabel: string;
  meetingUrl?: string | null;
}) {
  return sendOnce(
    `booking:${input.bookingId}:reminder:${input.kind}`,
    `reminder_${input.kind}`,
    input.to,
    input.kind === "24h" ? "Your session is tomorrow" : "Your session starts in about an hour",
    layout(
      "Session reminder",
      `Your consultation is scheduled for ${input.startLabel}.${input.meetingUrl ? `<br/><br/>Join: <a href="${input.meetingUrl}">${input.meetingUrl}</a>` : ""}`,
    ),
    input.bookingId,
  );
}

export async function sendReviewRequest(input: { to: string; bookingId: string; expertName: string }) {
  return sendOnce(
    `booking:${input.bookingId}:review-request`,
    "review_request",
    input.to,
    "How was your session?",
    layout(
      "Leave a review",
      `Please rate your session with ${input.expertName}. <a href="${APP_URL}/dashboard/bookings/${input.bookingId}">Write a review</a>`,
    ),
    input.bookingId,
  );
}

export async function sendStripeOnboardingReminder(input: { to: string; userId: string }) {
  return sendOnce(
    `user:${input.userId}:stripe-onboarding`,
    "stripe_onboarding",
    input.to,
    "Finish connecting payouts",
    layout(
      "Connect Stripe to get paid",
      `Complete Stripe onboarding so you can publish your profile and receive bookings. <a href="${APP_URL}/expert/dashboard/stripe">Continue</a>`,
    ),
  );
}
