/**
 * Development / demo sample data. Marked as seed accounts — not production users.
 * Imported by `prisma/seed.ts` and used as homepage fallbacks when the DB is empty.
 */

export type SampleSession = {
  durationMinutes: number;
  priceMinor: number;
  title: string;
};

export type SampleExpert = {
  clerkId: string;
  email: string;
  name: string;
  username: string;
  headline: string;
  biography: string;
  experience: string;
  timezone: string;
  meetingUrl: string;
  skills: string[];
  categorySlugs: string[];
  sessionPrices: SampleSession[];
  ratingTenths: number;
  reviewCount: number;
  reviewComment: string;
};

export const SAMPLE_CATEGORIES = [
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

export const SAMPLE_CUSTOMER = {
  clerkId: "seed_clerk_customer_1",
  email: "customer1@seed.micromentor.dev",
  name: "Casey Morgan",
};

/** Monday–Friday 09:00–17:00 (weekday 1–5). */
export const SAMPLE_WEEKDAY_AVAILABILITY = [1, 2, 3, 4, 5].map((weekday) => ({
  weekday,
  startMinutes: 9 * 60,
  endMinutes: 17 * 60,
}));

export const SAMPLE_EXPERTS: SampleExpert[] = [
  {
    clerkId: "seed_clerk_expert_1",
    email: "expert1@seed.micromentor.dev",
    name: "Alex Rivera",
    username: "alex-rivera",
    headline: "Staff engineer mentoring interview prep & system design",
    biography:
      "Development seed account. 10+ years building distributed systems. Helps mid-level engineers level up.",
    experience: "Staff engineer at two Series B companies. Mock interviews weekly.",
    timezone: "America/New_York",
    meetingUrl: "https://meet.example.com/alex-rivera",
    skills: ["System Design", "TypeScript", "Career Growth"],
    categorySlugs: ["programming", "career"],
    sessionPrices: [
      { durationMinutes: 15, priceMinor: 2500, title: "Quick career check-in" },
      { durationMinutes: 30, priceMinor: 5000, title: "Deep-dive mentoring" },
      { durationMinutes: 45, priceMinor: 7500, title: "System design workshop" },
    ],
    ratingTenths: 48,
    reviewCount: 2,
    reviewComment: "Helpful and concrete advice — highly recommend.",
  },
  {
    clerkId: "seed_clerk_expert_2",
    email: "expert2@seed.micromentor.dev",
    name: "Jordan Lee",
    username: "jordan-lee",
    headline: "Product leader for B2B SaaS roadmaps",
    biography:
      "Development seed account. Former PM at growth-stage startups. Focused on discovery and prioritization.",
    experience: "Directed product at two B2B SaaS companies from seed to Series A.",
    timezone: "America/Los_Angeles",
    meetingUrl: "https://meet.example.com/jordan-lee",
    skills: ["Roadmapping", "Discovery", "Stakeholder Management"],
    categorySlugs: ["product", "business"],
    sessionPrices: [
      { durationMinutes: 15, priceMinor: 3000, title: "Product pulse" },
      { durationMinutes: 30, priceMinor: 6000, title: "Roadmap clinic" },
      { durationMinutes: 45, priceMinor: 9000, title: "Discovery workshop" },
    ],
    ratingTenths: 46,
    reviewCount: 1,
    reviewComment: "Great session structure and clear next steps.",
  },
  {
    clerkId: "seed_clerk_expert_3",
    email: "expert3@seed.micromentor.dev",
    name: "Sam Okonkwo",
    username: "sam-okonkwo",
    headline: "Brand & growth marketing for early startups",
    biography:
      "Development seed account. Helps founders find positioning and channels that compound.",
    experience: "Built demand gen programs for three consumer and SaaS brands.",
    timezone: "Europe/London",
    meetingUrl: "https://meet.example.com/sam-okonkwo",
    skills: ["Positioning", "Content Strategy", "Paid Acquisition"],
    categorySlugs: ["marketing", "writing", "business"],
    sessionPrices: [
      { durationMinutes: 15, priceMinor: 2000, title: "Messaging sprint" },
      { durationMinutes: 30, priceMinor: 4500, title: "Growth strategy" },
      { durationMinutes: 45, priceMinor: 7000, title: "Channel deep dive" },
    ],
    ratingTenths: 45,
    reviewCount: 1,
    reviewComment: "Practical tips I used the same week.",
  },
  {
    clerkId: "seed_clerk_expert_4",
    email: "expert4@seed.micromentor.dev",
    name: "Priya Natarajan",
    username: "priya-natarajan",
    headline: "UX designer for fintech and trust-heavy products",
    biography:
      "Development seed account. Specializes in onboarding flows, accessibility, and research synthesis.",
    experience: "Lead designer at a payments company; previously agency UX for banks.",
    timezone: "Asia/Kolkata",
    meetingUrl: "https://meet.example.com/priya-natarajan",
    skills: ["UX Research", "Accessibility", "Design Systems"],
    categorySlugs: ["design", "product", "finance"],
    sessionPrices: [
      { durationMinutes: 15, priceMinor: 2200, title: "Critique a screen" },
      { durationMinutes: 30, priceMinor: 4800, title: "Flow review" },
      { durationMinutes: 45, priceMinor: 7200, title: "Research plan workshop" },
    ],
    ratingTenths: 49,
    reviewCount: 1,
    reviewComment: "Sharp critique with actionable Figma-level notes.",
  },
  {
    clerkId: "seed_clerk_expert_5",
    email: "expert5@seed.micromentor.dev",
    name: "Diego Alvarez",
    username: "diego-alvarez",
    headline: "Startup finance: runway, pricing, and fundraising narrative",
    biography:
      "Development seed account. Former operator-CFO. Helps founders model burn and talk to investors.",
    experience: "CFO at two venture-backed startups; angel investor in 8 companies.",
    timezone: "America/Chicago",
    meetingUrl: "https://meet.example.com/diego-alvarez",
    skills: ["Financial Modeling", "Pricing", "Fundraising"],
    categorySlugs: ["finance", "business"],
    sessionPrices: [
      { durationMinutes: 15, priceMinor: 3500, title: "Runway check" },
      { durationMinutes: 30, priceMinor: 7000, title: "Pricing clinic" },
      { durationMinutes: 45, priceMinor: 10500, title: "Deck numbers workshop" },
    ],
    ratingTenths: 47,
    reviewCount: 1,
    reviewComment: "Made our unit economics story actually make sense.",
  },
  {
    clerkId: "seed_clerk_expert_6",
    email: "expert6@seed.micromentor.dev",
    name: "Mina Chen",
    username: "mina-chen",
    headline: "Productivity systems for makers and managers",
    biography:
      "Development seed account. Coaches teams on focus, async writing, and calendar design.",
    experience: "Ops lead at a remote-first company of 120. Author of an internal writing guide.",
    timezone: "Asia/Singapore",
    meetingUrl: "https://meet.example.com/mina-chen",
    skills: ["Time Blocking", "Async Communication", "Team Rituals"],
    categorySlugs: ["productivity", "writing", "career"],
    sessionPrices: [
      { durationMinutes: 15, priceMinor: 1800, title: "Calendar triage" },
      { durationMinutes: 30, priceMinor: 4000, title: "Focus system setup" },
      { durationMinutes: 45, priceMinor: 6000, title: "Team ritual design" },
    ],
    ratingTenths: 44,
    reviewCount: 1,
    reviewComment: "Left with a weekly plan I actually stuck to.",
  },
];
