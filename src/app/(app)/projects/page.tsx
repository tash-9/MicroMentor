import { redirect } from "next/navigation";
import { DatabaseSetup } from "@/components/database-setup";
import { ProjectBoard } from "@/components/projects/project-board";
import { getCurrentUser } from "@/lib/session";
import { listProjects } from "@/server/projects";

export const dynamic = "force-dynamic";
export const metadata = { title: "Projects" };

export default async function ProjectsPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  try {
    const projects = await listProjects(user.id);
    return (
      <main className="mx-auto max-w-3xl px-4 py-8">
        <h1 className="font-display text-3xl font-semibold text-ink">Recommended projects</h1>
        <p className="mt-2 text-sm leading-6 text-muted">
          Each brief targets a missing skill. Add a GitHub link when you have something to show.
        </p>
        <div className="mt-6">
          <ProjectBoard projects={projects} />
        </div>
      </main>
    );
  } catch {
    return <DatabaseSetup />;
  }
}
