import Link from "next/link";

const legal = [
  { href: "/terms", label: "Terms" },
  { href: "/privacy", label: "Privacy" },
  { href: "/refund-policy", label: "Refund policy" },
];

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-line bg-card">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-10 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div>
          <p className="font-display text-lg text-ink">MicroMentor</p>
          <p className="mt-1 text-sm text-muted">Expert advice in minutes — focused sessions that move work forward.</p>
        </div>
        <div className="flex flex-wrap gap-4 text-sm text-muted">
          <Link href="/explore" className="hover:text-ink">
            Explore
          </Link>
          <Link href="/become-expert" className="hover:text-ink">
            Become an expert
          </Link>
          {legal.map((l) => (
            <Link key={l.href} href={l.href} className="hover:text-ink">
              {l.label}
            </Link>
          ))}
        </div>
      </div>
    </footer>
  );
}
