import Link from "next/link";

export const metadata = { title: "Terms" };

export default function TermsPage() {
  return (
    <main className="mx-auto max-w-2xl px-4 py-16">
      <Link href="/" className="text-sm font-medium text-accent">MicroMentor AI</Link>
      <h1 className="mt-6 font-display text-3xl font-semibold text-ink">Terms</h1>
      <div className="mt-4 space-y-3 text-sm leading-6 text-muted">
        <p>MicroMentor AI is a learning aid. Coverage scores and roadmaps are estimates based on a small role catalog and the skills you report. They are not a statement that an employer will hire you.</p>
        <p>Upload only resumes you have the right to share. Do not upload someone else’s personal data.</p>
        <p>You are responsible for the projects you publish and the links you attach to your account.</p>
      </div>
    </main>
  );
}
