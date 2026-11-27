import { redirect } from "next/navigation";
import { DatabaseSetup } from "@/components/database-setup";
import { RoadmapStudio } from "@/components/roadmap/roadmap-studio";
import { getCurrentUser } from "@/lib/session";
import { listRoles } from "@/server/catalog";
import { currentRoadmap } from "@/server/roadmaps";

export const dynamic = "force-dynamic";
export const metadata = { title: "Career Roadmap" };

export default async function RoadmapPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  try {
    const [roles, roadmap] = await Promise.all([listRoles(), currentRoadmap(user.id)]);
    return (
      <main className="mx-auto max-w-3xl px-4 py-8">
        <h1 className="font-display text-3xl font-semibold text-ink">Career roadmap</h1>
        <p className="mt-2 text-sm leading-6 text-muted">
          Weeks and hours come from your gaps and the time you set aside. Generating a new roadmap archives the previous one.
        </p>
        <div className="mt-6">
          <RoadmapStudio
            roles={roles}
            defaults={{
              targetRole: user.profile?.targetRole || roles[0]?.title || "",
              weeklyHours: user.profile?.weeklyHours ?? 10,
              learningPreference: user.profile?.learningPreference ?? "project_based",
            }}
            roadmap={roadmap}
          />
        </div>
      </main>
    );
  } catch {
    return <DatabaseSetup />;
  }
}
