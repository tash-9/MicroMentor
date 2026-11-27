import Link from "next/link";

export const metadata = { title: "Privacy" };

export default function PrivacyPage() {
  return (
    <main className="mx-auto max-w-2xl px-4 py-16">
      <Link href="/" className="text-sm font-medium text-accent">MicroMentor AI</Link>
      <h1 className="mt-6 font-display text-3xl font-semibold text-ink">Privacy</h1>
      <div className="mt-4 space-y-3 text-sm leading-6 text-muted">
        <p>Your account stores an email, a password hash, and a profile you choose to enter.</p>
        <p>Resume files stay in private server storage. They are not served from the public website. Analysis keeps extracted text so the same file is not sent to a model again unless you ask.</p>
        <p>If an OpenAI key is configured, resume text is sent to that API to draft a summary. Skill-coverage math runs locally and does not need a model.</p>
        <p>Sign out deletes the current session. Other sessions expire after 30 days.</p>
      </div>
    </main>
  );
}
