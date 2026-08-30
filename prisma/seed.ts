/**
 * Development seed for MicroMentor.
 *
 * Seed clerkIds are deterministic placeholders (e.g. `seed_clerk_expert_1`).
 * Real Clerk auth will NOT match these IDs unless you map them in Clerk or
 * update the DB after signing in with a real account.
 *
 * Guard: runs only when NODE_ENV !== "production" OR ALLOW_SEED=true.
 */
import { PrismaClient, ExpertStatus, OnboardingStep, UserRole } from "@prisma/client";

const prisma = new PrismaClient();

const CATEGORIES = [
  { slug: "career", name: "Career", description: "Career coaching and professional growth" },
  { slug: "business", name: "Business", description: "Entrepreneurship and business strategy" },
  { slug: "design", name: "Design", description: "Product, UX, and visual design" },
  { slug: "marketing", name: "Marketing", description: "Growth, content, and brand marketing" },
  { slug: "programming", name: "Programming", description: "Software engineering and architecture" },
  { slug: "finance", name: "Finance", description: "Personal and startup finance" },
  { slug: "product", name: "Product", description: "Product management and discovery" },
  { slug: "writing", name: "Writing", description: "Technical and creative writing" },
  { slug: "productivity", name: "Productivity", description: "Focus systems and time management" },
] as const;

type ExpertSeed = {
  clerkId: string;
  email: string;
  name: string;
  username: string;
  headline: string;
  biography: string;
  timezone: string;
  skills: string[];
  categorySlugs: string[];
  sessionPrices: { durationMinutes: number; priceMinor: number; title: string }[];
  ratingTenths: number;
  reviewCount: number;
};

const EXPERTS: ExpertSeed[] = [
  {
    clerkId: "seed_clerk_expert_1",
    email: "expert1@seed.micromentor.dev",
    name: "Alex Rivera",
    username: "alex-rivera",
    headline: "Staff engineer mentoring interview prep & system design",
    biography:
      "Development seed account. 10+ years building distributed systems. Helps mid-level engineers level up.",
    timezone: "America/New_York",
    skills: ["System Design", "TypeScript", "Career Growth"],
    categorySlugs: ["programming", "career"],
    sessionPrices: [
      { durationMinutes: 15, priceMinor: 2500, title: "Quick career check-in" },
      { durationMinutes: 30, priceMinor: 5000, title: "Deep-dive mentoring" },
      { durationMinutes: 45, priceMinor: 7500, title: "System design workshop" },
    ],
    ratingTenths: 48,
    reviewCount: 2,
  },
  {
    clerkId: "seed_clerk_expert_2",
    email: "expert2@seed.micromentor.dev",
    name: "Jordan Lee",
    username: "jordan-lee",
    headline: "Product leader for B2B SaaS roadmaps",
    biography:
      "Development seed account. Former PM at growth-stage startups. Focused on discovery and prioritization.",
    timezone: "America/Los_Angeles",
    skills: ["Roadmapping", "Discovery", "Stakeholder Management"],
    categorySlugs: ["product", "business"],
    sessionPrices: [
      { durationMinutes: 15, priceMinor: 3000, title: "Product pulse" },
      { durationMinutes: 30, priceMinor: 6000, title: "Roadmap clinic" },
      { durationMinutes: 45, priceMinor: 9000, title: "Discovery workshop" },
    ],
    ratingTenths: 46,
    reviewCount: 1,
  },
  {
    clerkId: "seed_clerk_expert_3",
    email: "expert3@seed.micromentor.dev",
    name: "Sam Okonkwo",
    username: "sam-okonkwo",
    headline: "Brand & growth marketing for early startups",
    biography:
      "Development seed account. Helps founders find positioning and channels that compound.",
    timezone: "Europe/London",
    skills: ["Positioning", "Content Strategy", "Paid Acquisition"],
    categorySlugs: ["marketing", "writing", "business"],
    sessionPrices: [
      { durationMinutes: 15, priceMinor: 2000, title: "Messaging sprint" },
      { durationMinutes: 30, priceMinor: 4500, title: "Growth strategy" },
      { durationMinutes: 45, priceMinor: 7000, title: "Channel deep dive" },
    ],
    ratingTenths: 45,
    reviewCount: 1,
  },
];

const CUSTOMER = {
  clerkId: "seed_clerk_customer_1",
  email: "customer1@seed.micromentor.dev",
  name: "Casey Morgan",
};

/** Monday–Friday 9:00–17:00 in expert timezone (weekday 1–5). */
const WEEKDAY_AVAILABILITY = [1, 2, 3, 4, 5].map((weekday) => ({
  weekday,
  startMinutes: 9 * 60,
  endMinutes: 17 * 60,
}));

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
    CATEGORIES.map((c) =>
      prisma.category.upsert({
        where: { slug: c.slug },
        create: c,
        update: { name: c.name, description: c.description },
      }),
    ),
  );
  const categoryBySlug = Object.fromEntries(categories.map((c) => [c.slug, c]));

  const customer = await prisma.user.upsert({
    where: { clerkId: CUSTOMER.clerkId },
    create: {
      clerkId: CUSTOMER.clerkId,
      email: CUSTOMER.email,
      name: CUSTOMER.name,
      role: UserRole.CUSTOMER,
    },
    update: {
      email: CUSTOMER.email,
      name: CUSTOMER.name,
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

  for (const expert of EXPERTS) {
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
        experience: "Seeded development expert profile",
        timezone: expert.timezone,
        meetingUrl: `https://meet.example.com/${expert.username}`,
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
        timezone: expert.timezone,
        meetingUrl: `https://meet.example.com/${expert.username}`,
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
      data: WEEKDAY_AVAILABILITY.map((w) => ({
        expertProfileId: profile.id,
        weekday: w.weekday,
        startMinutes: w.startMinutes,
        endMinutes: w.endMinutes,
        timezone: expert.timezone,
      })),
    });

    // Completed seed booking + review (deterministic ids via unique clerk/booking combo)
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
      const booking = await prisma.booking.create({
        data: {
          customerId: customer.id,
          expertProfileId: profile.id,
          sessionTypeId: sessionTypes[1]?.id ?? sessionTypes[0].id,
          status: "COMPLETED",
          startAt: pastStart,
          endAt: pastEnd,
          durationMinutes: duration,
          amountMinor: sessionTypes[1]?.priceMinor ?? sessionTypes[0].priceMinor,
          platformFeeMinor: Math.floor(
            ((sessionTypes[1]?.priceMinor ?? sessionTypes[0].priceMinor) * 1500) / 10_000,
          ),
          expertAmountMinor:
            (sessionTypes[1]?.priceMinor ?? sessionTypes[0].priceMinor) -
            Math.floor(
              ((sessionTypes[1]?.priceMinor ?? sessionTypes[0].priceMinor) * 1500) / 10_000,
            ),
          currency: "usd",
          meetingUrl: profile.meetingUrl,
          completedAt: pastEnd,
          confirmationEmailSent: true,
        },
      });
      bookingId = booking.id;
    }

    if (bookingId && !existingBooking?.review) {
      const comments = [
        "Helpful and concrete advice — highly recommend.",
        "Great session structure and clear next steps.",
        "Practical tips I used the same week.",
      ];
      reviewsToCreate.push({
        customerId: customer.id,
        expertProfileId: profile.id,
        rating: Math.round(expert.ratingTenths / 10),
        comment: comments[EXPERTS.indexOf(expert) % comments.length],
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
        rating: Math.min(5, Math.max(1, review.rating)),
        comment: review.comment,
        hidden: false,
      },
      update: {
        rating: Math.min(5, Math.max(1, review.rating)),
        comment: review.comment,
        hidden: false,
      },
    });
  }

  console.log(`Seeded ${CATEGORIES.length} categories, ${EXPERTS.length} experts, sample reviews.`);
  console.log("Demo expert clerkIds: seed_clerk_expert_1 … seed_clerk_expert_3");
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
