import type { ReactNode } from "react";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { AppShell } from "@/components/app/shell";
import { DatabaseSetup } from "@/components/database-setup";
import { getCurrentUser } from "@/lib/session";

export const dynamic = "force-dynamic";

export default async function AppLayout({ children }: { children: ReactNode }) {
  let user;
  try {
    user = await getCurrentUser();
  } catch {
    return <DatabaseSetup />;
  }
  if (!user) redirect("/login");
  const pathname = (await headers()).get("x-pathname") ?? "";
  if (!user.profile?.onboardingComplete && pathname !== "/onboarding") redirect("/onboarding");

  return (
    <AppShell user={{ name: user.profile?.fullName || user.email, email: user.email }}>
      {children}
    </AppShell>
  );
}
