import Link from "next/link";
import { prisma, isNextBuildPhase } from "@/lib/db";
import { SAMPLE_CATEGORIES } from "@/data/samples";

const FALLBACK_CATEGORIES = SAMPLE_CATEGORIES.map((c) => ({ slug: c.slug, name: c.name }));

export const dynamic = "force-dynamic";

export default async function HomePage() {
  let categories = FALLBACK_CATEGORIES;
  if (!isNextBuildPhase()) {
    try {
      const rows = await prisma.category.findMany({
        orderBy: { name: "asc" },
        take: 8,
        select: { slug: true, name: true },
      });
      if (rows.length) categories = rows as typeof FALLBACK_CATEGORIES;
    } catch {
      // DB may be unavailable during local UI bootstrap
    }
  }

  return (
    <div>
      <section className="relative overflow-hidden hero-atmosphere text-white">
        <div className="pointer-events-none absolute inset-0 hero-grid" aria-hidden />
        <div
          className="pointer-events-none absolute -left-24 top-24 h-64 w-64 rounded-full bg-teal-400/20 blur-3xl animate-soft-pulse"
          aria-hidden
        />
        <div className="relative mx-auto flex min-h-[88vh] max-w-6xl flex-col justify-center px-4 py-20 sm:px-6">
          <p className="animate-fade-up font-display text-4xl tracking-tight sm:text-5xl md:text-6xl">MicroMentor</p>
          <h1 className="animate-fade-up-delay mt-4 max-w-2xl font-display text-3xl font-medium leading-tight tracking-tight sm:text-4xl md:text-5xl">
            Get expert advice in minutes.
          </h1>
          <p className="animate-fade-up-delay mt-5 max-w-xl text-base text-teal-50/85 sm:text-lg">
            Book focused 15–45 minute sessions with vetted experts. Pay only for the time you need — no retainers, no
            endless calls.
          </p>

          <form action="/explore" method="get" className="animate-fade-up-delay mt-8 max-w-xl">
            <label htmlFor="home-q" className="sr-only">
              Search experts
            </label>
            <div className="flex flex-col gap-3 sm:flex-row">
              <input
                id="home-q"
                name="q"
                placeholder="Search skills, topics, or experts…"
                className="h-12 flex-1 rounded-xl border border-white/15 bg-white/10 px-4 text-white placeholder:text-teal-100/60 backdrop-blur"
              />
              <button
                type="submit"
                className="h-12 rounded-xl bg-white px-5 text-sm font-semibold text-ink hover:bg-teal-50"
              >
                Search
              </button>
            </div>
          </form>

          <div className="animate-fade-up-delay mt-6 flex flex-wrap gap-2">
            {categories.map((c) => (
              <Link
                key={c.slug}
                href={`/explore?category=${encodeURIComponent(c.slug)}`}
                className="rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 text-sm text-teal-50/90 hover:bg-white/10"
              >
                {c.name}
              </Link>
            ))}
          </div>

          <div className="animate-fade-up-delay mt-10 flex flex-wrap gap-3">
            <Link
              href="/explore"
              className="inline-flex h-12 items-center rounded-xl bg-accent px-6 text-sm font-semibold text-white hover:bg-accent-hover"
            >
              Find an Expert
            </Link>
            <Link
              href="/become-expert"
              className="inline-flex h-12 items-center rounded-xl border border-white/25 bg-transparent px-6 text-sm font-semibold text-white hover:bg-white/10"
            >
              Become an Expert
            </Link>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <h2 className="font-display text-2xl text-ink sm:text-3xl">How it works</h2>
        <p className="mt-2 max-w-2xl text-muted">Three steps from question to clarity.</p>
        <ol className="mt-10 grid gap-8 sm:grid-cols-3">
          {[
            { t: "Find the right expert", d: "Filter by category, skill, price, and rating." },
            { t: "Book a short session", d: "Pick a 15, 30, or 45 minute slot that fits your calendar." },
            { t: "Meet and move forward", d: "Join a secure video link and leave with actionable next steps." },
          ].map((item, i) => (
            <li key={item.t}>
              <p className="text-sm font-semibold text-accent">0{i + 1}</p>
              <h3 className="mt-2 font-display text-xl text-ink">{item.t}</h3>
              <p className="mt-2 text-sm text-muted">{item.d}</p>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
