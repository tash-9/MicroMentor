import Link from "next/link";

export default function CheckoutSuccessPage() {
  return (
    <div className="mx-auto max-w-lg px-4 py-20 text-center sm:px-6">
      <p className="text-sm font-semibold text-accent">Payment received</p>
      <h1 className="mt-2 font-display text-3xl text-ink">You are booked</h1>
      <p className="mt-3 text-muted">
        A confirmation email is on the way with your meeting details. You can also find the session in your dashboard.
      </p>
      <div className="mt-8 flex justify-center gap-3">
        <Link href="/dashboard" className="rounded-xl bg-accent px-5 py-2.5 text-sm font-medium text-white hover:bg-accent-hover">
          View bookings
        </Link>
        <Link href="/explore" className="rounded-xl border border-line px-5 py-2.5 text-sm font-medium text-ink hover:bg-card">
          Explore more
        </Link>
      </div>
    </div>
  );
}
