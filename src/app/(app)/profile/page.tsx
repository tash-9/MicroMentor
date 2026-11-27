import { redirect } from "next/navigation";
import { DatabaseSetup } from "@/components/database-setup";
import { ProfileForm } from "@/components/profile/profile-form";
import { getCurrentUser } from "@/lib/session";
import { userWithSkills } from "@/server/account";
import { listRoles, listSkills } from "@/server/catalog";

export const dynamic = "force-dynamic";
export const metadata = { title: "My Profile" };

export default async function ProfilePage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  try {
    const [roles, skills, account] = await Promise.all([listRoles(), listSkills(), userWithSkills(user.id)]);
    return (
      <main className="mx-auto max-w-3xl px-4 py-8">
        <h1 className="font-display text-3xl font-semibold text-ink">My profile</h1>
        <p className="mt-2 text-sm text-muted">Proficiency is your own rating, from 1 novice to 5 expert. Resume confirmation can update it later.</p>
        <div className="mt-6">
          <ProfileForm
            roles={roles}
            catalog={skills.map((skill) => ({ name: skill.name, category: skill.category }))}
            initial={{
              fullName: account.profile?.full_name ?? "",
              bio: account.profile?.bio ?? "",
              experienceLevel: account.profile?.experience_level ?? "Junior",
              targetRole: account.profile?.target_role ?? roles[0]?.title ?? "",
              githubUrl: account.profile?.github_url ?? "",
              portfolioUrl: account.profile?.portfolio_url ?? "",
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
