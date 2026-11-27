import Link from "next/link";
import { redirect } from "next/navigation";
import { DatabaseSetup } from "@/components/database-setup";
import { buttonClass } from "@/components/ui/button";
import { getCurrentUser } from "@/lib/session";
import { dashboardSummary } from "@/server/dashboard";

export const dynamic = "force-dynamic";

export const metadata = { title: "Dashboard" };

export default async function DashboardPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  let summary;
  try {
    summary = await dashboardSummary(user.id);
  } catch {
    return <DatabaseSetup />;
  }
  const coverage = summary.skill_coverage ?? 0;

  return (
    <main className="mx-auto max-w-5xl px-4 py-8">
      <p className="text-sm text-muted">Hello{user.profile?.fullName ? `, ${user.profile.fullName.split(" ")[0]}` : ""}</p>
      <h1 className="mt-1 font-display text-3xl font-semibold text-ink">Career progress</h1>
      <div className="mt-6 grid gap-4 md:grid-cols-[220px_1fr]">
        <section className="rounded-3xl border border-line bg-card p-5 text-center">
          <div
            className="mx-auto grid h-36 w-36 place-items-center rounded-full"
            style={{ background: `conic-gradient(#4f46e5 ${coverage * 3.6}deg, #e2e8f0 0deg)` }}
          >
            <div className="grid h-28 w-28 place-items-center rounded-full bg-card">
              <div>
                <p className="font-display text-3xl font-semibold text-ink">{summary.skill_coverage ?? "—"}</p>
                <p className="text-xs text-muted">{summary.skill_coverage == null ? "No role yet" : "coverage"}</p>
              </div>
            </div>
          </div>
          <p className="mt-3 text-sm font-semibold text-ink">{summary.readiness_label ?? "Choose a target role"}</p>
          <p className="mt-1 text-xs text-muted">{summary.target_role ?? "No target role"}</p>
        </section>
        <section className="rounded-3xl border border-line bg-ink p-6 text-white">
          <p className="text-xs font-semibold uppercase tracking-wide text-indigo-200">Next action</p>
          <h2 className="mt-2 font-display text-2xl font-semibold">{summary.next_action.label}</h2>
          <p className="mt-2 text-sm leading-6 text-slate-300">{summary.next_action.reason}</p>
          <Link href={summary.next_action.href} className={`${buttonClass("secondary", "md", "mt-5 bg-white text-ink hover:bg-indigo-50")}`}>
            Continue
          </Link>
        </section>
      </div>
      <div className="mt-4 grid gap-4 sm:grid-cols-3">
        {[
          ["Roadmap", `${summary.roadmap_completion}% complete`, `${summary.roadmap_tasks_done}/${summary.roadmap_tasks_total} tasks`],
          ["Learning", `${summary.learning_activity_30d}`, "tasks finished in 30 days"],
          ["Evidence", `${summary.project_count} projects`, `${summary.resume_count} resumes analyzed`],
        ].map(([title, value, detail]) => (
          <article key={title} className="rounded-2xl border border-line bg-card p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-muted">{title}</p>
            <p className="mt-2 font-display text-2xl font-semibold text-ink">{value}</p>
            <p className="text-sm text-muted">{detail}</p>
          </article>
        ))}
      </div>
      <section className="mt-6 rounded-3xl border border-line bg-card p-5">
        <h2 className="font-semibold text-ink">Skill coverage</h2>
        {summary.disclaimer ? <p className="mt-1 text-xs leading-5 text-muted">{summary.disclaimer}</p> : null}
        <div className="mt-4 space-y-3">
          {summary.requirements.map((item) => {
            const ratio = Math.min(100, Math.round((item.user_proficiency / Math.max(item.required_proficiency, 1)) * 100));
            return (
              <div key={item.name}>
                <div className="flex justify-between text-sm">
                  <span className="font-medium text-ink">{item.name}</span>
                  <span className="text-muted">{item.user_proficiency}/{item.required_proficiency}</span>
                </div>
                <div className="mt-1 h-2 rounded-full bg-slate-100">
                  <div className="h-2 rounded-full bg-accent" style={{ width: `${ratio}%` }} />
                </div>
              </div>
            );
          })}
          {!summary.requirements.length ? <p className="text-sm text-muted">Finish onboarding to see a role comparison.</p> : null}
        </div>
      </section>
    </main>
  );
}
