# Stripe Projects for MicroMentor

Short guide for provisioning stack services with the [Stripe Projects CLI](https://docs.stripe.com/projects).

## Prerequisites

```bash
stripe plugin install projects
stripe login
```

## Inspect the catalog

```bash
stripe projects catalog
```

Filter or search in your terminal for providers such as Prisma, Clerk, Vercel, PostHog, Neon, Railway, Customer.io, AgentMail, and Datadog. Catalog contents change over time — always trust the live CLI output.

## Initialize a project

Stripe Projects requires **live-mode** CLI context (even when you develop against test API keys for Checkout). If preflight fails with `PROJECTS_CONTEXT_MISMATCH`, switch context first (use the account id printed by the CLI):

```bash
stripe projects init --preflight --json
# If remedy says switch to live:
stripe switch context <acct_...> --live
```

From the MicroMentor repo root:

```bash
stripe projects init --accept-tos --yes
```

This creates `.projects/` state used by the CLI. Credential caches under `.projects/vault` and `.projects/cache` stay gitignored.

**Note (this machine):** As of the last agent run, Projects was not initialized because the CLI was in test mode. Provisioning Prisma/Clerk/Vercel/PostHog through Projects is blocked until you run the live-context switch above. You can still develop with manually created Postgres, Clerk, and Stripe test keys.

## Add core services

Exact resource slugs vary by catalog version. Typical flow:

```bash
# Database (pick one that appears in catalog)
stripe projects add prisma/postgres
# or: stripe projects add neon/database

# Auth
stripe projects add clerk/app

# Hosting
stripe projects add vercel/project

# Product analytics
stripe projects add posthog/project
```

Then sync credentials into your local env file:

```bash
stripe projects env --pull
```

Merge pulled values with the variables documented in [`.env.example`](../.env.example). MicroMentor still expects names like `DATABASE_URL`, Clerk `NEXT_PUBLIC_*` / `CLERK_SECRET_KEY`, and PostHog `NEXT_PUBLIC_POSTHOG_*`.

## What Projects usually does *not* cover

Create these outside Projects (unless they later appear in `stripe projects catalog`):

- **Resend** — primary email provider in this codebase
- **Sentry** — primary error monitoring DSN

Suggested Projects-friendly substitutes if you prefer staying inside the catalog:

- Email → **AgentMail** or **Customer.io**
- Observability → **Datadog**

Wire substitutes by adapting `src/lib/email` and `src/lib/observability/sentry` (or env-only if the SDK already matches).

## Stripe itself

Payments and Connect are configured with normal Stripe API keys (`STRIPE_SECRET_KEY`, webhook secret), not via Projects catalog entries. For local webhooks:

```bash
stripe listen --forward-to localhost:3000/api/stripe/webhook
```

## Related

- Full setup: [README.md](../README.md)
- Env template: [`.env.example`](../.env.example)
