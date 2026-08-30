# MicroMentor

Marketplace for short, paid mentoring sessions (15 / 30 / 45 minutes). Customers discover experts, book timed slots, pay via Stripe Checkout with Connect destination charges, and receive email confirmations. Experts onboard with Stripe Connect Accounts v2 (Express / recipient) and manage availability.

## Overview

- **Customers** browse `/explore`, open an expert profile, pick a session type + slot, and pay.
- **Experts** complete onboarding (profile → skills → pricing → availability → Stripe → publish).
- **Platform** takes an application fee (`PLATFORM_FEE_BPS`, default 15%), handles webhooks idempotently, and exposes admin moderation APIs.
- **Auth** is Clerk. Admins are assigned via `ADMIN_CLERK_USER_IDS`.

## Architecture

```
Next.js App Router (src/app)
  ├── Public: /, /explore, /expert/[username], legal pages
  ├── Auth: Clerk middleware + syncCurrentUser
  ├── API: checkout, cancel, slots, Connect onboard, Stripe webhook, cron, admin
  └── Libs (src/lib)
        booking/   transitions, overlap, cancel, engine
        availability/ slot generation
        stripe/    Connect v2, Checkout destination charges, webhooks
        email/     Resend templates + EmailDispatch idempotency
        money/     platform fee in basis points
Prisma + PostgreSQL
```

Key invariants:

- Booking status machine in `src/lib/booking/transitions.ts`
- Overlap checks before confirming slots
- Cancellation policy in `src/lib/config/cancellation.ts` (full refund ≥24h, 50% inside 24h, none after start)
- Webhook dedupe via unique `WebhookEvent.eventId`

## Requirements

- Node.js 20+
- PostgreSQL
- Stripe account (test mode for local)
- Clerk application
- Optional: Resend, Sentry, PostHog

## Installation

```bash
npm install
cp .env.example .env
# fill DATABASE_URL, Clerk, Stripe, etc.

npm run db:generate
npm run db:migrate   # or: npm run db:push
npm run db:seed      # development demo data

npm run dev
```

Useful scripts:

| Script | Command |
| --- | --- |
| `dev` | Next.js development server |
| `build` / `start` | Production build & serve |
| `test` | Vitest once |
| `test:watch` | Vitest watch |
| `test:e2e` | Playwright smoke |
| `db:generate` | `prisma generate` |
| `db:migrate` | `prisma migrate dev` |
| `db:push` | `prisma db push` |
| `db:seed` | `tsx prisma/seed.ts` |
| `typecheck` | `tsc --noEmit` |
| `lint` | ESLint |

### Seed data

`npm run db:seed` reads sample records from [`src/data/samples.ts`](./src/data/samples.ts) (6 demo experts, 9 categories, Mon–Fri 09:00–17:00, session types 15/30/45, and sample reviews).

**Important:** Seed users use deterministic Clerk IDs such as `seed_clerk_expert_1` and `seed_clerk_customer_1`. Real Clerk sign-in will **not** match these unless you map IDs or update rows after creating real accounts. Seed refuses to run in production unless `ALLOW_SEED=true`.

## Environment variables

See [`.env.example`](./.env.example) for the full list:

| Variable | Purpose |
| --- | --- |
| `DATABASE_URL` | PostgreSQL connection string |
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` / `CLERK_SECRET_KEY` | Clerk auth |
| `NEXT_PUBLIC_CLERK_SIGN_IN_URL` / `NEXT_PUBLIC_CLERK_SIGN_UP_URL` | Auth routes |
| `STRIPE_SECRET_KEY` / `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | Stripe API |
| `STRIPE_WEBHOOK_SECRET` | Webhook signature verification |
| `RESEND_API_KEY` / `RESEND_FROM_EMAIL` | Transactional email. Without a verified domain, use `MicroMentor <onboarding@resend.dev>` — Resend only delivers to the email on your Resend account. |
| `NEXT_PUBLIC_APP_URL` | Canonical app URL (Checkout redirects, emails) |
| `SENTRY_DSN` | Error monitoring |
| `NEXT_PUBLIC_POSTHOG_KEY` / `NEXT_PUBLIC_POSTHOG_HOST` | Product analytics |
| `PLATFORM_FEE_BPS` | Application fee in basis points (1500 = 15%) |
| `ADMIN_CLERK_USER_IDS` | Comma-separated Clerk user IDs treated as admins |
| `CRON_SECRET` | Bearer token for `/api/cron/*` |

## Stripe setup

### Connect Accounts v2 (Express / recipient)

Experts get Connected Accounts created via Accounts v2 with Express dashboard and recipient capabilities (`stripe_transfers`). Onboarding uses Account Links. Payout readiness is synced from `v2.core.account.updated` / `account.updated` webhooks.

See `src/lib/stripe/connect.ts`.

### Destination charges + application fee

Checkout Sessions charge the customer on the platform and transfer to the expert with:

- `payment_intent_data.transfer_data.destination` → expert `stripeAccountId`
- `payment_intent_data.application_fee_amount` → platform fee in minor units

See `src/lib/stripe/checkout.ts` and `PLATFORM_FEE_BPS`.

### Checkout + webhooks

1. `POST /api/checkout` creates a `PENDING_PAYMENT` booking and a Checkout Session.
2. Stripe sends events to `POST /api/stripe/webhook`.
3. Handlers confirm payment, mark failures/expiries, sync Connect status, and process refunds.
4. Events are claimed in `WebhookEvent` first (unique `eventId`) so retries are idempotent.

**Local webhook forwarding:**

```bash
stripe listen --forward-to localhost:3000/api/stripe/webhook
```

Copy the printed `whsec_…` into `STRIPE_WEBHOOK_SECRET`.

Subscribe at least to:

- `checkout.session.completed`
- `checkout.session.async_payment_succeeded`
- `checkout.session.async_payment_failed`
- `checkout.session.expired`
- `charge.refunded`
- `account.updated` / `v2.core.account.updated`

## Stripe Projects catalog notes

Stripe Projects can provision and sync credentials for many third-party services. See [docs/STRIPE_PROJECTS.md](./docs/STRIPE_PROJECTS.md).

**Typically available via Projects** (examples): Prisma Postgres, Clerk, Vercel, PostHog, Neon, Railway, Customer.io, AgentMail, Datadog, and others — run `stripe projects catalog` for the live list.

**Usually NOT in the catalog / create separately:**

- **Resend** (transactional email used by this app) — create at [resend.com](https://resend.com) and set `RESEND_API_KEY` / `RESEND_FROM_EMAIL`.
- **Sentry** (error monitoring) — create separately and set `SENTRY_DSN`.

**Projects alternatives:**

| Need | This repo default | Projects-friendly alternatives |
| --- | --- | --- |
| Email | Resend | AgentMail, Customer.io |
| Observability | Sentry | Datadog |

## Admin assignment

Set `ADMIN_CLERK_USER_IDS` to a comma-separated list of Clerk user IDs. On user sync (`syncCurrentUser` / `requireAdmin`), those users are promoted to `ADMIN` and can call `/api/admin/*`.

## Production checklist

- [ ] Production `DATABASE_URL` with migrations applied (`prisma migrate deploy`)
- [ ] Clerk production keys + allowed origins
- [ ] Stripe live keys + Connect platform profile complete
- [ ] Live webhook endpoint with signing secret; Connect + Checkout events enabled
- [ ] `NEXT_PUBLIC_APP_URL` set to the public HTTPS origin
- [ ] Resend: sandbox `onboarding@resend.dev` is fine for local/demo; for production, verify your domain and set `RESEND_FROM_EMAIL` to that domain
- [ ] `PLATFORM_FEE_BPS` reviewed
- [ ] `ADMIN_CLERK_USER_IDS` set to real admin Clerk IDs
- [ ] `CRON_SECRET` set; cron job hits `/api/cron/reminders` with Bearer auth
- [ ] Sentry / PostHog configured (optional but recommended)
- [ ] `ALLOW_SEED` is **not** enabled
- [ ] Legal pages (terms, privacy, refund policy) reviewed

## Known limitations

- **Reschedule is deferred** — cancel the existing booking and rebook a new slot. In-place reschedule is not implemented.
- Seed Clerk IDs are placeholders and do not authenticate via real Clerk sessions.
- Meeting links are stored on the expert profile / booking; deep calendar integrations are out of scope for v1.

## Phase 2 features

- In-place reschedule with overlap re-validation
- Rich expert dashboard UX (calendar drag-edit, payout history)
- Customer messaging / async Q&A
- Waitlists and package / multi-session purchases
- Stronger fraud controls and dispute automation
- Multi-currency pricing beyond USD defaults
- Mobile-native booking flows

## Testing

```bash
npm test           # unit + integration (mocked DB where needed)
npm run test:e2e   # Playwright smoke on / and /explore
```

Integration tests mock Prisma for webhook idempotency and skip live DB suites when `DATABASE_URL` is unset. E2E skips auth-heavy flows unless `E2E_CLERK_USER_EMAIL` is provided.

## License

Private / unpublished — all rights reserved unless otherwise noted.
