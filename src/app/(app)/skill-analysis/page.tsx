import { redirect } from "next/navigation";
import { DatabaseSetup } from "@/components/database-setup";
import { AppError } from "@/lib/errors";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/input";
import { getCurrentUser } from "@/lib/session";
import { listRoles } from "@/server/catalog";
import { gapReport } from "@/server/gaps";

export const dynamic = "force-dynamic";
export const metadata = { title: "Skill Gaps" };

const PRIORITY_STYLE = {
  high: "bg-red-50 text-danger",
  medium: "bg-amber-50 text-warning",
  low: "bg-slate-100 text-muted",
};

export default async function SkillAnalysisPage({ searchParams }: { searchParams: Promise<{ role?: string }> }) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  const { role } = await searchParams;
  try {
    const roles = await listRoles();
    const report = await gapReport(user.id, role || null);
    return (
      <main className="mx-auto max-w-5xl px-4 py-8">
        <h1 className="font-display text-3xl font-semibold text-ink">Skill gaps</h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-muted">{report.disclaimer}</p>
        <form action="/skill-analysis" className="mt-6 flex flex-col gap-3 sm:flex-row">
          <Select name="role" defaultValue={report.role_id} aria-label="Target role">
            {roles.map((item) => (
              <option key={item.id} value={item.id}>{item.title}</option>
            ))}
          </Select>
          <Button type="submit" variant="outline">Compare</Button>
        </form>
        <section className="mt-6 rounded-3xl border border-line bg-card p-5">
          <p className="text-sm text-muted">{report.target_role}</p>
          <p className="mt-1 font-display text-4xl font-semibold text-ink">{report.skill_coverage}%</p>
          <p className="text-sm font-medium text-ink">{report.readiness_label}</p>
        </section>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <section className="rounded-3xl border border-line bg-card p-5">
            <h2 className="font-semibold text-ink">Meeting the bar</h2>
            <ul className="mt-3 space-y-2">
              {report.existing_skills.map((skill) => (
                <li key={skill.name} className="flex justify-between text-sm">
                  <span>{skill.name}</span>
                  <span className="text-muted">{skill.proficiency}/5</span>
                </li>
              ))}
              {!report.existing_skills.length ? <li className="text-sm text-muted">No required skill is at the target proficiency yet.</li> : null}
            </ul>
          </section>
          <section className="rounded-3xl border border-line bg-card p-5">
            <h2 className="font-semibold text-ink">Still missing</h2>
            <ul className="mt-3 space-y-2">
              {report.missing_skills.map((skill) => (
                <li key={skill.name} className="flex items-center justify-between gap-3 text-sm">
                  <span>
                    {skill.name}
                    <span className="mt-0.5 block text-xs text-muted">You {skill.user_proficiency}/5 · role {skill.required_proficiency}/5 · importance {skill.importance}</span>
                  </span>
                  <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${PRIORITY_STYLE[skill.priority]}`}>{skill.priority}</span>
                </li>
              ))}
              {!report.missing_skills.length ? <li className="text-sm text-muted">Every catalog skill for this role is at the target proficiency.</li> : null}
            </ul>
          </section>
        </div>
      </main>
    );
  } catch (error) {
    if (error instanceof AppError) {
      return (
        <main className="mx-auto max-w-3xl px-4 py-8">
          <h1 className="font-display text-3xl font-semibold text-ink">Skill gaps</h1>
          <p className="mt-3 text-sm text-muted">{error.message}</p>
        </main>
      );
    }
    return <DatabaseSetup />;
  }
}
