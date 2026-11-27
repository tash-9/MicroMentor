import { redirect } from "next/navigation";
import { DatabaseSetup } from "@/components/database-setup";
import { OnboardingForm } from "@/components/onboarding/onboarding-form";
import { getCurrentUser } from "@/lib/session";
import { userWithSkills } from "@/server/account";
import { listRoles, listSkills } from "@/server/catalog";

export const dynamic = "force-dynamic";
export const metadata = { title: "Onboarding" };

export default async function OnboardingPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  try {
    const [roles, skills, account] = await Promise.all([listRoles(), listSkills(), userWithSkills(user.id)]);
    return (
      <main className="mx-auto max-w-3xl px-4 py-8">
        <h1 className="font-display text-3xl font-semibold text-ink">Set up your developer profile</h1>
        <p className="mt-2 text-sm text-muted">This is the context every gap report, roadmap, and project recommendation uses.</p>
        <div className="mt-6">
          <OnboardingForm
            roles={roles}
            catalog={skills.map((skill) => ({ name: skill.name, category: skill.category }))}
            initial={{
              fullName: account.profile?.full_name ?? "",
              experienceLevel: account.profile?.experience_level ?? "Junior",
              targetRole: account.profile?.target_role ?? roles[0]?.title ?? "",
              githubUrl: account.profile?.github_url ?? "",
              portfolioUrl: account.profile?.portfolio_url ?? "",
              weeklyHours: account.profile?.weekly_hours ?? 10,
              learningPreference: account.profile?.learning_preference ?? "project_based",
              skills: account.skills.map((skill) => ({ name: skill.name, proficiency: skill.proficiency })),
            }}
          />
        </div>
      </main>
    );
  } catch {
    return <DatabaseSetup />;
  }
}
