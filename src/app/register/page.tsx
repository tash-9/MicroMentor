import Link from "next/link";
import { redirect } from "next/navigation";
import { AuthForm } from "@/components/auth/auth-form";
import { DatabaseSetup } from "@/components/database-setup";
import { getCurrentUser } from "@/lib/session";

export const dynamic = "force-dynamic";

export default async function RegisterPage() {
  let user;
  try {
    user = await getCurrentUser();
  } catch {
    return <DatabaseSetup />;
  }
  if (user) redirect(user.profile?.onboardingComplete ? "/dashboard" : "/onboarding");

  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-4 py-12">
      <Link href="/" className="font-display text-lg font-semibold text-ink">
        MicroMentor AI
      </Link>
      <h1 className="mt-8 font-display text-3xl font-semibold text-ink">Create your account</h1>
      <p className="mt-2 text-sm text-muted">Next you will pick a target role and the skills you already have.</p>
      <div className="mt-6">
        <AuthForm mode="register" />
      </div>
    </main>
  );
}
