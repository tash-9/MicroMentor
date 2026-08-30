import { getStripe } from "@/lib/stripe/client";
import { APP_URL } from "@/lib/config/platform";

export async function createConnectedAccount(input: {
  email: string;
  displayName: string;
  country?: string;
}) {
  const stripe = getStripe();
  return stripe.v2.core.accounts.create({
    display_name: input.displayName,
    contact_email: input.email,
    dashboard: "express",
    identity: {
      country: input.country ?? "US",
    },
    configuration: {
      recipient: {
        capabilities: {
          stripe_balance: {
            stripe_transfers: { requested: true },
          },
        },
      },
    },
    defaults: {
      responsibilities: {
        fees_collector: "application",
        losses_collector: "application",
      },
    },
    metadata: {
      platform: "micromentor",
    },
  });
}

export async function createAccountOnboardingLink(accountId: string) {
  const stripe = getStripe();
  return stripe.accountLinks.create({
    account: accountId,
    refresh_url: `${APP_URL}/expert/dashboard/stripe?onboarding=refresh`,
    return_url: `${APP_URL}/expert/dashboard/stripe?onboarding=return`,
    type: "account_onboarding",
  });
}

export async function createDashboardLoginLink(accountId: string) {
  const stripe = getStripe();
  return stripe.accounts.createLoginLink(accountId);
}

export function isRecipientPayoutsReady(account: {
  configuration?: {
    recipient?: {
      capabilities?: {
        stripe_balance?: {
          stripe_transfers?: { status?: string | null } | null;
        } | null;
      } | null;
    } | null;
  } | null;
}): boolean {
  return (
    account.configuration?.recipient?.capabilities?.stripe_balance?.stripe_transfers?.status ===
    "active"
  );
}
