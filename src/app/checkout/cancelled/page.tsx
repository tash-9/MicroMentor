import Link from "next/link";

export default function CheckoutCancelledPage() {
  return (
    <div className="mx-auto max-w-lg px-4 py-20 text-center sm:px-6">
      <h1 className="font-display text-3xl text-ink">Checkout cancelled</h1>
      <p className="mt-3 text-muted">No charge was made. You can return to the expert profile and try again when ready.</p>
      <div className="mt-8 flex justify-center gap-3">
        <Link href="/explore" className="rounded-xl bg-accent px-5 py-2.5 text-sm font-medium text-white hover:bg-accent-hover">
          Back to explore
        </Link>
        <Link href="/dashboard" className="rounded-xl border border-line px-5 py-2.5 text-sm font-medium text-ink">
          Dashboard
        </Link>
      </div>
    </div>
  );
}
