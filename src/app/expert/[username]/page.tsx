import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ExpertStatus } from "@prisma/client";
import { prisma } from "@/lib/db";
import { formatMoney } from "@/lib/money";
import { Badge } from "@/components/ui/badge";
import { BookSession } from "@/components/booking/book-session";
import { trackEvent } from "@/lib/analytics";

type Params = Promise<{ username: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { username } = await params;
  const expert = await prisma.expertProfile.findUnique({
    where: { username },
    select: { headline: true, user: { select: { name: true } }, username: true },
  });
  if (!expert) return { title: "Expert" };
  return {
    title: expert.user.name ?? expert.username,
    description: expert.headline ?? `Book a session with ${expert.username} on MicroMentor.`,
  };
}

export default async function ExpertProfilePage({ params }: { params: Params }) {
  const { username } = await params;
  const expert = await prisma.expertProfile.findUnique({
    where: { username },
    include: {
      user: { select: { name: true, imageUrl: true } },
      skills: { select: { name: true } },
      categories: { select: { name: true, slug: true } },
      sessionTypes: {
        where: { active: true },
        orderBy: { priceMinor: "asc" },
        select: {
          id: true,
          title: true,
          description: true,
          durationMinutes: true,
          priceMinor: true,
          currency: true,
        },
      },
      reviews: {
        where: { hidden: false },
        orderBy: { createdAt: "desc" },
        take: 8,
        select: {
          id: true,
          rating: true,
          comment: true,
          createdAt: true,
          customer: { select: { name: true } },
        },
      },
    },
  });

  if (!expert || expert.status !== ExpertStatus.ACTIVE) notFound();

  trackEvent("anon", "expert_profile_viewed", { username });

  const rating = expert.averageRating / 10;

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="grid gap-10 lg:grid-cols-[1fr_360px]">
        <div>
          <div className="flex items-start gap-4">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={expert.photoUrl || expert.user.imageUrl || "/vercel.svg"}
              alt=""
              className="h-20 w-20 rounded-full object-cover bg-slate-100"
            />
            <div>
              <h1 className="font-display text-3xl text-ink">{expert.user.name ?? expert.username}</h1>
              <p className="text-muted">@{expert.username}</p>
              <p className="mt-2 text-sm text-muted">
                {expert.reviewCount > 0
                  ? `${rating.toFixed(1)} average · ${expert.reviewCount} reviews`
                  : "New on MicroMentor"}
              </p>
            </div>
          </div>

          {expert.headline ? <p className="mt-6 text-lg text-foreground">{expert.headline}</p> : null}

          <div className="mt-4 flex flex-wrap gap-2">
            {expert.categories.map((c) => (
              <Badge key={c.slug} tone="accent">
                {c.name}
              </Badge>
            ))}
            {expert.skills.map((s) => (
              <Badge key={s.name}>{s.name}</Badge>
            ))}
          </div>

          {expert.biography ? (
            <section className="mt-10">
              <h2 className="font-display text-xl text-ink">About</h2>
              <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-foreground/90">{expert.biography}</p>
            </section>
          ) : null}

          {expert.experience ? (
            <section className="mt-8">
              <h2 className="font-display text-xl text-ink">Experience</h2>
              <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-foreground/90">{expert.experience}</p>
            </section>
          ) : null}

          <section className="mt-10">
            <h2 className="font-display text-xl text-ink">Sessions</h2>
            <ul className="mt-4 space-y-3">
              {expert.sessionTypes.map((s) => (
                <li key={s.id} className="rounded-xl border border-line bg-card px-4 py-3">
                  <div className="flex items-center justify-between gap-3">
                    <p className="font-medium text-ink">{s.title}</p>
                    <p className="text-sm font-medium">{formatMoney(s.priceMinor, s.currency)}</p>
                  </div>
                  <p className="mt-1 text-sm text-muted">{s.durationMinutes} minutes</p>
                  {s.description ? <p className="mt-2 text-sm text-foreground/80">{s.description}</p> : null}
                </li>
              ))}
            </ul>
          </section>

          <section className="mt-10">
            <h2 className="font-display text-xl text-ink">Reviews</h2>
            {expert.reviews.length === 0 ? (
              <p className="mt-3 text-sm text-muted">No reviews yet.</p>
            ) : (
              <ul className="mt-4 space-y-4">
                {expert.reviews.map((r) => (
                  <li key={r.id} className="border-t border-line pt-4">
                    <p className="text-sm font-medium text-ink">
                      {r.rating}/5 · {r.customer.name ?? "Customer"}
                    </p>
                    {r.comment ? <p className="mt-1 text-sm text-foreground/85">{r.comment}</p> : null}
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>

        <aside className="h-fit rounded-2xl border border-line bg-card p-5 lg:sticky lg:top-24">
          <h2 className="font-display text-xl text-ink">Book a session</h2>
          <p className="mt-1 text-sm text-muted">Choose a session type and time that works for you.</p>
          <div className="mt-5">
            <BookSession username={expert.username} sessionTypes={expert.sessionTypes} />
          </div>
        </aside>
      </div>
    </div>
  );
}
