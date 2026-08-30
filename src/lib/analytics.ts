import { PostHog } from "posthog-node";

let client: PostHog | null | undefined;

function getClient() {
  if (client !== undefined) return client;
  const key = process.env.NEXT_PUBLIC_POSTHOG_KEY;
  if (!key) {
    client = null;
    return client;
  }
  client = new PostHog(key, {
    host: process.env.NEXT_PUBLIC_POSTHOG_HOST ?? "https://us.i.posthog.com",
  });
  return client;
}

export function trackEvent(
  distinctId: string,
  event:
    | "expert_profile_viewed"
    | "search_performed"
    | "booking_started"
    | "checkout_started"
    | "booking_confirmed"
    | "session_completed"
    | "review_submitted"
    | "expert_onboarding_started"
    | "expert_onboarding_completed",
  properties?: Record<string, string | number | boolean>,
) {
  const ph = getClient();
  if (!ph) return;
  ph.capture({ distinctId, event, properties });
}
