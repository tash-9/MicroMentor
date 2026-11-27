import Link from "next/link";
import { buttonClass } from "@/components/ui/button";
import { APP_NAME } from "@/lib/config";
import { getCurrentUser } from "@/lib/session";

const QUESTIONS = [
  "What skills do I currently have?",
  "What skills am I missing for my target role?",
  "What should I learn next?",
  "What practical projects should I build?",
  "Am I ready to apply for my target job?",
];

const STEPS = [
  { title: "Profile", body: "Tell us your level, the role you want, and the skills you can already use." },
  { title: "Resume", body: "Upload a PDF. We extract skills from the text and let you correct them." },
  { title: "Gaps", body: "A weighted formula compares your proficiency with a shared role catalog." },
  { title: "Plan", body: "Weekly tasks and practice projects follow the highest-importance gaps." },
];

const MODULES = [
  ["Developer profile", "Experience, target role, GitHub, and a proficiency for each skill you claim."],
  ["Resume analyzer", "Private file storage, text extraction, and suggestions you can edit."],
  ["Skill gaps", "Existing skills, missing skills, and a priority for each gap."],
  ["Career roadmap", "Weekly milestones sized to the hours you can actually spend."],
  ["Project recommendations", "A build brief for the skills that move coverage the most."],
  ["Progress dashboard", "Coverage, roadmap completion, and one next action."],
];

export const dynamic = "force-dynamic";

export default async function HomePage() {
  let signedIn = false;
  try {
    signedIn = Boolean(await getCurrentUser());
  } catch {
    signedIn = false;
  }

  return (
    <div>
      <header className="hero-atmosphere text-white">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
          <Link href="/" className="font-display text-lg font-semibold">
            {APP_NAME}
          </Link>
          <div className="flex items-center gap-2">
            {signedIn ? (
              <Link href="/dashboard" className={buttonClass("secondary", "sm", "bg-white text-ink hover:bg-indigo-50")}>
                Open dashboard
              </Link>
            ) : (
              <>
                <Link href="/login" className="rounded-xl px-3 py-2 text-sm font-medium text-white/90 hover:bg-white/10">
                  Sign in
                </Link>
                <Link href="/register" className={buttonClass("secondary", "sm", "bg-white text-ink hover:bg-indigo-50")}>
                  Get started
                </Link>
              </>
            )}
          </div>
        </div>
        <section className="relative overflow-hidden">
          <div className="pointer-events-none absolute inset-0 hero-grid" aria-hidden />
          <div className="relative mx-auto grid max-w-6xl gap-12 px-4 py-16 md:grid-cols-[1.2fr_0.8fr] md:py-24">
            <div className="animate-fade-up">
              <p className="text-sm font-medium text-indigo-200">For software developers and IT professionals</p>
              <h1 className="mt-3 max-w-xl font-display text-4xl font-semibold leading-tight sm:text-5xl">
                Know what to learn before you apply.
              </h1>
              <p className="mt-5 max-w-xl text-base leading-7 text-indigo-100/90">
                MicroMentor compares the skills you report with a target role, then turns the gaps into a weekly plan
                and a project you can ship. The readiness number is an estimate, not a promise of a job.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link href={signedIn ? "/dashboard" : "/register"} className={buttonClass("secondary", "lg", "bg-white text-ink hover:bg-indigo-50")}>
                  {signedIn ? "Continue your plan" : "Create a free account"}
                </Link>
                <Link href="/login" className="inline-flex h-12 items-center rounded-xl border border-white/20 px-5 text-sm font-medium text-white hover:bg-white/10">
                  I already have an account
                </Link>
              </div>
            </div>
            <ol className="animate-fade-up rounded-3xl border border-white/10 bg-white/10 p-5 backdrop-blur">
              {QUESTIONS.map((question, index) => (
                <li key={question} className="flex gap-3 border-b border-white/10 py-3 last:border-b-0">
                  <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white/15 text-xs font-semibold">
                    {index + 1}
                  </span>
                  <span className="text-sm leading-6 text-indigo-50">{question}</span>
                </li>
              ))}
            </ol>
          </div>
        </section>
      </header>

      <main>
        <section className="mx-auto max-w-6xl px-4 py-16">
          <h2 className="font-display text-3xl font-semibold text-ink">How a plan gets made</h2>
          <div className="mt-8 grid gap-4 md:grid-cols-4">
            {STEPS.map((step, index) => (
              <article key={step.title} className="rounded-2xl border border-line bg-card p-5 shadow-sm">
                <p className="text-xs font-semibold uppercase tracking-wide text-accent">0{index + 1}</p>
                <h3 className="mt-2 font-semibold text-ink">{step.title}</h3>
                <p className="mt-2 text-sm leading-6 text-muted">{step.body}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="border-y border-line bg-white">
          <div className="mx-auto grid max-w-6xl gap-8 px-4 py-16 md:grid-cols-[0.8fr_1.2fr]">
            <div>
              <h2 className="font-display text-3xl font-semibold text-ink">Coverage is calculated, not guessed.</h2>
              <p className="mt-4 text-sm leading-6 text-muted">
                Each required skill has an importance weight and a target proficiency. Your coverage is the weighted
                share of that bar you already meet. The model can explain a resume. It does not decide whether you are
                hireable.
              </p>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              {MODULES.map(([title, body]) => (
                <article key={title} className="rounded-2xl border border-line p-4">
                  <h3 className="font-semibold text-ink">{title}</h3>
                  <p className="mt-1 text-sm leading-6 text-muted">{body}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-4 py-16">
          <div className="rounded-3xl bg-ink px-6 py-10 text-white sm:px-10">
            <h2 className="font-display text-3xl font-semibold">Free while you are building the habit.</h2>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-300">
              The first version is a single account, a shared skill catalog, and as many roadmap refreshes as the rate
              limit allows. Subscriptions, mock interviews, and a native mobile app come after this workflow is useful.
            </p>
            <Link href="/register" className={`${buttonClass("secondary", "lg", "mt-6 bg-white text-ink hover:bg-indigo-50")}`}>
              Start with your target role
            </Link>
          </div>
        </section>
      </main>

      <footer className="border-t border-line">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-6 text-sm text-muted">
          <p>© {new Date().getFullYear()} MicroMentor AI</p>
          <div className="flex gap-4">
            <Link href="/privacy" className="hover:text-ink">Privacy</Link>
            <Link href="/terms" className="hover:text-ink">Terms</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
