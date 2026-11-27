import { redirect } from "next/navigation";
import { DatabaseSetup } from "@/components/database-setup";
import { SettingsForm } from "@/components/settings/settings-form";
import { getCurrentUser } from "@/lib/session";

export const dynamic = "force-dynamic";
export const metadata = { title: "Settings" };

export default async function SettingsPage() {
  let user;
  try {
    user = await getCurrentUser();
  } catch {
    return <DatabaseSetup />;
  }
  if (!user) redirect("/login");
  return (
      <main className="mx-auto max-w-xl px-4 py-8">
        <h1 className="font-display text-3xl font-semibold text-ink">Settings</h1>
        <div className="mt-6">
          <SettingsForm
            email={user.email}
            weeklyHours={user.profile?.weeklyHours ?? 10}
            learningPreference={user.profile?.learningPreference ?? "project_based"}
          />
        </div>
      </main>
  );
}
