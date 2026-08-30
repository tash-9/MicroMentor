import Link from "next/link";
import Image from "next/image";
import { prisma, isNextBuildPhase } from "@/lib/db";
import { searchExperts } from "@/lib/experts/search";
import { formatMoney } from "@/lib/money";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export const dynamic = "force-dynamic";

type SearchParams = {
  q?: string;
  category?: string;
  skill?: string;
  minPrice?: string;
  maxPrice?: string;
  minRating?: string;
  duration?: string;
  page?: string;
};

export default async function ExplorePage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;
  const page = Math.max(1, Number(params.page ?? "1") || 1);

  let categories: { slug: string; name: string }[] = [];
  if (!isNextBuildPhase()) {
    try {
      categories = await prisma.category.findMany({
        select: { slug: true, name: true },
        orderBy: { name: "asc" },
      });
    } catch {
      categories = [];
    }
  }

  let result: Awaited<ReturnType<typeof searchExperts>> | null = null;
  let errorMessage: string | null = null;
  if (!isNextBuildPhase()) {
    try {
      result = await searchExperts({
        q: params.q,
        category: params.category,
        skill: params.skill,
        minPrice: params.minPrice ? Number(params.minPrice) : undefined,
        maxPrice: params.maxPrice ? Number(params.maxPrice) : undefined,
        minRating: params.minRating ? Number(params.minRating) : undefined,
        duration: params.duration ? Number(params.duration) : undefined,
        page,
        pageSize: 12,
      });
    } catch {
      errorMessage = "Connect a database and run migrations + seed to browse experts.";
    }
  }

  const totalPages = result ? Math.max(1, Math.ceil(result.total / result.pageSize)) : 1;

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="max-w-2xl">
        <h1 className="font-display text-3xl text-ink sm:text-4xl">Explore experts</h1>
        <p className="mt-2 text-muted">
          Filter by category, skill, price, rating, and session length — then book a focused session.
        </p>
      </div>

      <form className="mt-8 grid gap-3 rounded-2xl border border-line bg-card p-4 sm:grid-cols-2 lg:grid-cols-4" method="get">
        <div className="sm:col-span-2">
          <Input name="q" defaultValue={params.q ?? ""} placeholder="What do you need help with?" aria-label="Search" />
        </div>
        <SelectLike name="category" defaultValue={params.category ?? ""} label="Category">
          <option value="">All categories</option>
          {categories.map((c) => (
            <option key={c.slug} value={c.slug}>
              {c.name}
            </option>
          ))}
        </SelectLike>
        <Input name="skill" defaultValue={params.skill ?? ""} placeholder="Skill" aria-label="Skill" />
        <Input name="minPrice" type="number" min={0} step={100} defaultValue={params.minPrice ?? ""} placeholder="Min price (¢)" aria-label="Min price cents" />
        <Input name="maxPrice" type="number" min={0} step={100} defaultValue={params.maxPrice ?? ""} placeholder="Max price (¢)" aria-label="Max price cents" />
        <SelectLike name="minRating" defaultValue={params.minRating ?? ""} label="Min rating">
          <option value="">Any rating</option>
          {[4, 3, 2].map((r) => (
            <option key={r} value={r}>
              {r}+ stars
            </option>
          ))}
        </SelectLike>
        <SelectLike name="duration" defaultValue={params.duration ?? ""} label="Duration">
          <option value="">Any duration</option>
          <option value="15">15 min</option>
          <option value="30">30 min</option>
          <option value="45">45 min</option>
        </SelectLike>
        <div className="flex items-end sm:col-span-2 lg:col-span-4">
          <Button type="submit">Apply filters</Button>
        </div>
      </form>

      {errorMessage ? (
        <EmptyState className="mt-10" title="No experts yet" description={errorMessage} />
      ) : result && result.experts.length === 0 ? (
        <EmptyState
          className="mt-10"
          title="No matches"
          description="Try broadening your search or clearing filters."
        />
      ) : result ? (
        <>
          <p className="mt-6 text-sm text-muted">
            {result.total} expert{result.total === 1 ? "" : "s"}
          </p>
          <ul className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {result.experts.map((expert) => {
              const photo = expert.photoUrl || expert.user.imageUrl;
              const lowest = expert.sessionTypes[0];
              const durations = [...new Set(expert.sessionTypes.map((s) => s.durationMinutes))].sort(
                (a, b) => a - b,
              );
              return (
                <li key={expert.id}>
                  <Link
                    href={`/expert/${expert.username}`}
                    className="flex h-full flex-col rounded-2xl border border-line bg-card p-5 transition hover:border-teal-300 hover:shadow-sm"
                  >
                    <div className="flex items-start gap-3">
                      <div className="relative h-12 w-12 overflow-hidden rounded-full bg-slate-100">
                        {photo ? (
                          <Image src={photo} alt="" fill className="object-cover" sizes="48px" />
                        ) : (
                          <span className="flex h-full w-full items-center justify-center text-sm font-medium text-muted">
                            {(expert.user.name ?? expert.username).slice(0, 1).toUpperCase()}
                          </span>
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-medium text-ink">{expert.user.name ?? expert.username}</p>
                        <p className="mt-0.5 line-clamp-2 text-sm text-muted">{expert.headline}</p>
                      </div>
                    </div>
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {expert.skills.slice(0, 4).map((s) => (
                        <Badge key={s.name}>{s.name}</Badge>
                      ))}
                    </div>
                    <div className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-4 text-sm">
                      <span className="text-muted">
                        {(expert.averageRating / 10).toFixed(1)} · {expert.reviewCount} reviews
                      </span>
                      {lowest ? (
                        <span className="font-medium text-ink">
                          from {formatMoney(lowest.priceMinor, lowest.currency)}
                        </span>
                      ) : null}
                    </div>
                    {durations.length ? (
                      <p className="mt-1 text-xs text-muted">{durations.join(" / ")} min</p>
                    ) : null}
                  </Link>
                </li>
              );
            })}
          </ul>

          {totalPages > 1 ? (
            <nav className="mt-8 flex items-center justify-center gap-3" aria-label="Pagination">
              {page > 1 ? (
                <Link
                  className="rounded-lg border border-line px-3 py-1.5 text-sm"
                  href={`/explore?${new URLSearchParams({ ...params, page: String(page - 1) } as Record<string, string>).toString()}`}
                >
                  Previous
                </Link>
              ) : null}
              <span className="text-sm text-muted">
                Page {page} of {totalPages}
              </span>
              {page < totalPages ? (
                <Link
                  className="rounded-lg border border-line px-3 py-1.5 text-sm"
                  href={`/explore?${new URLSearchParams({ ...params, page: String(page + 1) } as Record<string, string>).toString()}`}
                >
                  Next
                </Link>
              ) : null}
            </nav>
          ) : null}
        </>
      ) : null}
    </div>
  );
}

function SelectLike({
  name,
  defaultValue,
  label,
  children,
}: {
  name: string;
  defaultValue: string;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block text-sm">
      <span className="mb-1 block text-muted">{label}</span>
      <select
        name={name}
        defaultValue={defaultValue}
        className="h-11 w-full rounded-xl border border-line bg-white px-3 text-sm text-ink"
      >
        {children}
      </select>
    </label>
  );
}
