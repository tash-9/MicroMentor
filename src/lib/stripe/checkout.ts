import { APP_URL, CHECKOUT_TTL_SECONDS } from "@/lib/config/platform";
import { getStripe, randomSuffix } from "@/lib/stripe/client";

export async function createBookingCheckoutSession(input: {
  bookingId: string;
  customerEmail: string;
  title: string;
  amountMinor: number;
  currency: string;
  platformFeeMinor: number;
  destinationAccountId: string;
}) {
  const stripe = getStripe();
  const expiresAt = Math.floor(Date.now() / 1000) + CHECKOUT_TTL_SECONDS;

  return stripe.checkout.sessions.create({
    mode: "payment",
    customer_email: input.customerEmail,
    client_reference_id: input.bookingId,
    success_url: `${APP_URL}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${APP_URL}/checkout/cancelled?bookingId=${input.bookingId}`,
    expires_at: expiresAt,
    integration_identifier: `micromentor_checkout_${randomSuffix()}`,
    line_items: [
      {
        quantity: 1,
        price_data: {
          currency: input.currency,
          unit_amount: input.amountMinor,
          product_data: {
            name: input.title,
          },
        },
      },
    ],
    payment_intent_data: {
      application_fee_amount: input.platformFeeMinor,
      transfer_data: {
        destination: input.destinationAccountId,
      },
      metadata: {
        bookingId: input.bookingId,
      },
    },
    metadata: {
      bookingId: input.bookingId,
    },
  });
}
