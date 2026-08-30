import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { ModerateReviewButton } from "@/components/admin/moderate-review-button";

export default async function AdminReviewsPage() {
  await requireAdmin();
  const reviews = await prisma.review.findMany({
    orderBy: { createdAt: "desc" },
    take: 100,
    include: {
      customer: { select: { name: true, email: true } },
      expert: { select: { username: true } },
    },
  });

  return (
    <div>
      <h2 className="font-display text-xl text-ink">Reviews</h2>
      <ul className="mt-4 space-y-3">
        {reviews.map((r) => (
          <li key={r.id} className="rounded-2xl border border-line bg-card p-4 text-sm">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="font-medium text-ink">
                  {r.rating}/5 · @{r.expert.username} · {r.customer.name ?? r.customer.email}
                </p>
                <p className="mt-1 text-muted">{r.comment || "No comment"}</p>
                <p className="mt-1 text-xs text-muted">{r.hidden ? "Hidden" : "Visible"}</p>
              </div>
              <ModerateReviewButton reviewId={r.id} hidden={r.hidden} />
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
