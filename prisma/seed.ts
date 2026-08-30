/**
 * Development seed for MicroMentor.
 *
 * Sample records live in `src/data/samples.ts`.
 * Seed clerkIds are deterministic placeholders (e.g. `seed_clerk_expert_1`).
 * Real Clerk auth will NOT match these IDs unless you map them in Clerk or
 * update the DB after signing in with a real account.
 *
 * Guard: runs only when NODE_ENV !== "production" OR ALLOW_SEED=true.
 */
import { config } from "dotenv";
config();

import { PrismaClient, ExpertStatus, OnboardingStep, UserRole } from "@prisma/client";
import {
  SAMPLE_CATEGORIES,
  SAMPLE_CUSTOMER,
  SAMPLE_EXPERTS,
  SAMPLE_WEEKDAY_AVAILABILITY,
} from "../src/data/samples";

const prisma = new PrismaClient();

async function main() {
  const allowSeed =
    process.env.NODE_ENV !== "production" || process.env.ALLOW_SEED === "true";

  if (!allowSeed) {
    console.error(
      "Refusing to seed: set NODE_ENV to a non-production value or ALLOW_SEED=true.",
    );
    process.exit(1);
  }

  console.log("Seeding MicroMentor development data…");
  console.log(
    "Note: seed clerkIds (seed_clerk_*) will not match real Clerk users unless mapped.",
  );

  const categories = await Promise.all(
    SAMPLE_CATEGORIES.map((c) =>
      prisma.category.upsert({
        where: { slug: c.slug },
        create: { slug: c.slug, name: c.name, description: c.description },
        update: { name: c.name, description: c.description },
      }),
    ),
  );
  const categoryBySlug = Object.fromEntries(categories.map((c) => [c.slug, c]));

  const customer = await prisma.user.upsert({
    where: { clerkId: SAMPLE_CUSTOMER.clerkId },
    create: {
      clerkId: SAMPLE_CUSTOMER.clerkId,
      email: SAMPLE_CUSTOMER.email,
      name: SAMPLE_CUSTOMER.name,
      role: UserRole.CUSTOMER,
    },
    update: {
      email: SAMPLE_CUSTOMER.email,
      name: SAMPLE_CUSTOMER.name,
      role: UserRole.CUSTOMER,
    },
  });

  const reviewsToCreate: {
    customerId: string;
    expertProfileId: string;
    rating: number;
    comment: string;
    bookingId: string;
  }[] = [];

  for (const expert of SAMPLE_EXPERTS) {
    const user = await prisma.user.upsert({
      where: { clerkId: expert.clerkId },
      create: {
        clerkId: expert.clerkId,
        email: expert.email,
        name: expert.name,
        role: UserRole.EXPERT,
      },
      update: {
        email: expert.email,
        name: expert.name,
        role: UserRole.EXPERT,
      },
    });

    const profile = await prisma.expertProfile.upsert({
      where: { userId: user.id },
      create: {
        userId: user.id,
        username: expert.username,
        headline: expert.headline,
        biography: expert.biography,
        experience: expert.experience,
        timezone: expert.timezone,
        meetingUrl: expert.meetingUrl,
        status: ExpertStatus.ACTIVE,
        onboardingStep: OnboardingStep.COMPLETE,
        acceptingBookings: true,
        publishedAt: new Date(),
        stripeOnboardingDone: true,
        stripePayoutsReady: true,
        stripeAccountId: `acct_seed_${expert.username.replace(/-/g, "_")}`,
        averageRating: expert.ratingTenths,
        reviewCount: expert.reviewCount,
        categories: {
          connect: expert.categorySlugs.map((slug) => ({ id: categoryBySlug[slug].id })),
        },
      },
      update: {
        username: expert.username,
        headline: expert.headline,
        biography: expert.biography,
        experience: expert.experience,
        timezone: expert.timezone,
        meetingUrl: expert.meetingUrl,
        status: ExpertStatus.ACTIVE,
        onboardingStep: OnboardingStep.COMPLETE,
        acceptingBookings: true,
        publishedAt: new Date(),
        stripeOnboardingDone: true,
        stripePayoutsReady: true,
        averageRating: expert.ratingTenths,
        reviewCount: expert.reviewCount,
        categories: {
          set: expert.categorySlugs.map((slug) => ({ id: categoryBySlug[slug].id })),
        },
      },
    });

    await prisma.expertSkill.deleteMany({ where: { expertProfileId: profile.id } });
    await prisma.expertSkill.createMany({
      data: expert.skills.map((name) => ({ expertProfileId: profile.id, name })),
    });

    await prisma.sessionType.deleteMany({ where: { expertProfileId: profile.id } });
    const sessionTypes = await Promise.all(
      expert.sessionPrices.map((s) =>
        prisma.sessionType.create({
          data: {
            expertProfileId: profile.id,
            durationMinutes: s.durationMinutes,
            priceMinor: s.priceMinor,
            currency: "usd",
            title: s.title,
            description: `${s.durationMinutes}-minute session (seed)`,
            active: true,
          },
        }),
      ),
    );

    await prisma.availability.deleteMany({ where: { expertProfileId: profile.id } });
    await prisma.availability.createMany({
      data: SAMPLE_WEEKDAY_AVAILABILITY.map((w) => ({
        expertProfileId: profile.id,
        weekday: w.weekday,
        startMinutes: w.startMinutes,
        endMinutes: w.endMinutes,
        timezone: expert.timezone,
      })),
    });

    const pastStart = new Date();
    pastStart.setUTCDate(pastStart.getUTCDate() - 14);
    pastStart.setUTCHours(15, 0, 0, 0);
    const duration = sessionTypes[1]?.durationMinutes ?? 30;
    const pastEnd = new Date(pastStart.getTime() + duration * 60_000);

    const existingBooking = await prisma.booking.findFirst({
      where: {
        customerId: customer.id,
        expertProfileId: profile.id,
        status: "COMPLETED",
      },
      include: { review: true },
    });

    let bookingId = existingBooking?.id;
    if (!existingBooking) {
      const amountMinor = sessionTypes[1]?.priceMinor ?? sessionTypes[0].priceMinor;
      const platformFeeMinor = Math.floor((amountMinor * 1500) / 10_000);
      const booking = await prisma.booking.create({
        data: {
          customerId: customer.id,
          expertProfileId: profile.id,
          sessionTypeId: sessionTypes[1]?.id ?? sessionTypes[0].id,
          status: "COMPLETED",
          startAt: pastStart,
          endAt: pastEnd,
          durationMinutes: duration,
          amountMinor,
          platformFeeMinor,
          expertAmountMinor: amountMinor - platformFeeMinor,
          currency: "usd",
          meetingUrl: profile.meetingUrl,
          completedAt: pastEnd,
          confirmationEmailSent: true,
        },
      });
      bookingId = booking.id;
    }

    if (bookingId && !existingBooking?.review) {
      reviewsToCreate.push({
        customerId: customer.id,
        expertProfileId: profile.id,
        rating: Math.min(5, Math.max(1, Math.round(expert.ratingTenths / 10))),
        comment: expert.reviewComment,
        bookingId,
      });
    }
  }

  for (const review of reviewsToCreate) {
    await prisma.review.upsert({
      where: { bookingId: review.bookingId },
      create: {
        bookingId: review.bookingId,
        customerId: review.customerId,
        expertProfileId: review.expertProfileId,
        rating: review.rating,
        comment: review.comment,
        hidden: false,
      },
      update: {
        rating: review.rating,
        comment: review.comment,
        hidden: false,
      },
    });
  }

  console.log(
    `Seeded ${SAMPLE_CATEGORIES.length} categories, ${SAMPLE_EXPERTS.length} experts, sample reviews.`,
  );
  console.log("Demo expert clerkIds: seed_clerk_expert_1 … seed_clerk_expert_6");
  console.log("Demo customer clerkId: seed_clerk_customer_1");
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
