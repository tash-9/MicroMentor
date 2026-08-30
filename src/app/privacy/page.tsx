import type { Metadata } from "next";
import { APP_NAME } from "@/lib/config/platform";

export const metadata: Metadata = { title: "Privacy Policy" };

export default function PrivacyPage() {
  return (
    <article className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <h1 className="font-display text-3xl text-ink">Privacy Policy</h1>
      <p className="mt-4 text-sm text-muted">Last updated: August 30, 2026</p>
      <div className="mt-8 space-y-4 text-sm leading-relaxed text-foreground/90">
        <p>
          {APP_NAME} collects account data (name, email, profile details), booking information, and payment metadata
          needed to operate the marketplace. Payment card details are handled by Stripe and are not stored on our servers.
        </p>
        <h2 className="font-display text-xl text-ink">How we use data</h2>
        <p>We use data to provide bookings, send transactional emails, prevent fraud, improve the product, and meet legal obligations.</p>
        <h2 className="font-display text-xl text-ink">Sharing</h2>
        <p>
          We share limited data with service providers (Clerk for auth, Stripe for payments, email delivery, analytics)
          under contracts that restrict use of your information.
        </p>
        <h2 className="font-display text-xl text-ink">Your choices</h2>
        <p>You may request access, correction, or deletion of your account data subject to legal retention requirements.</p>
        <h2 className="font-display text-xl text-ink">Contact</h2>
        <p>Privacy questions: privacy@{APP_NAME.toLowerCase()}.com</p>
      </div>
    </article>
  );
}
