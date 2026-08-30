import type { Metadata } from "next";
import { APP_NAME } from "@/lib/config/platform";

export const metadata: Metadata = { title: "Terms of Service" };

export default function TermsPage() {
  return (
    <article className="mx-auto max-w-3xl px-4 py-12 sm:px-6 prose-sm">
      <h1 className="font-display text-3xl text-ink">Terms of Service</h1>
      <p className="mt-4 text-sm text-muted">Last updated: August 30, 2026</p>
      <div className="mt-8 space-y-4 text-sm leading-relaxed text-foreground/90">
        <p>
          Welcome to {APP_NAME}. By accessing or using our marketplace, you agree to these Terms. {APP_NAME} connects
          customers with independent experts for short paid mentoring sessions.
        </p>
        <h2 className="font-display text-xl text-ink">Accounts</h2>
        <p>You must provide accurate account information and keep your login secure. You are responsible for activity under your account.</p>
        <h2 className="font-display text-xl text-ink">Bookings & payments</h2>
        <p>
          Session prices are set by experts. Payments are processed by Stripe. Platform fees may apply. Booking
          confirmation occurs after successful payment.
        </p>
        <h2 className="font-display text-xl text-ink">Expert services</h2>
        <p>
          Experts are independent contractors, not employees of {APP_NAME}. Advice is informational and not a substitute
          for licensed professional services where required by law.
        </p>
        <h2 className="font-display text-xl text-ink">Cancellations</h2>
        <p>Cancellations and refunds are governed by our Refund Policy.</p>
        <h2 className="font-display text-xl text-ink">Prohibited use</h2>
        <p>Do not misuse the platform, harass others, or attempt unauthorized access to systems or data.</p>
        <h2 className="font-display text-xl text-ink">Contact</h2>
        <p>Questions about these Terms: support@{APP_NAME.toLowerCase()}.com</p>
      </div>
    </article>
  );
}
