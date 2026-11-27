import { redirect } from "next/navigation";
import { DatabaseSetup } from "@/components/database-setup";
import { ResumeStudio } from "@/components/resume/resume-studio";
import { getCurrentUser } from "@/lib/session";
import { listResumes } from "@/server/resumes";
import type { ExtractedResume } from "@/types/career";

export const dynamic = "force-dynamic";
export const metadata = { title: "Resume Analyzer" };

export default async function ResumePage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  try {
    const resumes = await listResumes(user.id);
    const latest = resumes[0];
    return (
      <main className="mx-auto max-w-3xl px-4 py-8">
        <h1 className="font-display text-3xl font-semibold text-ink">Resume analyzer</h1>
        <p className="mt-2 text-sm leading-6 text-muted">
          Text is extracted on the server. Skills are matched to the catalog, and anything the file asks the model to do is ignored.
        </p>
        <div className="mt-6">
          <ResumeStudio
            initial={
              latest
                ? {
                    id: latest.id,
                    original_filename: latest.original_filename,
                    status: latest.status,
                    analysis: latest.analysis as ExtractedResume | null,
                  }
                : null
            }
          />
        </div>
      </main>
    );
  } catch {
    return <DatabaseSetup />;
  }
}
