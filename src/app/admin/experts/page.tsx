import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { Badge } from "@/components/ui/badge";
import { ExpertStatusActions } from "@/components/admin/expert-status-actions";

export default async function AdminExpertsPage() {
  await requireAdmin();
  const experts = await prisma.expertProfile.findMany({
    orderBy: { updatedAt: "desc" },
    take: 100,
    include: { user: { select: { name: true, email: true } } },
  });

  return (
    <div>
      <h2 className="font-display text-xl text-ink">Experts</h2>
      <ul className="mt-4 space-y-3">
        {experts.map((e) => (
          <li key={e.id} className="rounded-2xl border border-line bg-card p-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="font-medium text-ink">
                  @{e.username} · {e.user.name ?? e.user.email}
                </p>
                <p className="mt-1 text-sm text-muted">{e.headline ?? "No headline"}</p>
                <div className="mt-2">
                  <Badge tone={e.status === "ACTIVE" ? "success" : e.status === "PENDING_REVIEW" ? "warning" : "default"}>
                    {e.status}
                  </Badge>
                </div>
              </div>
              <ExpertStatusActions expertId={e.id} current={e.status} />
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
