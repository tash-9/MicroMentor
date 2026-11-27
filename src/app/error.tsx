"use client";

import Link from "next/link";
import { useEffect } from "react";

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="mx-auto max-w-lg px-4 py-16 text-center">
      <h1 className="font-display text-3xl font-semibold text-ink">Something went wrong</h1>
      <p className="mt-3 text-sm text-muted">Try again. If the database is not running, start PostgreSQL and refresh.</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <button type="button" onClick={reset} className="inline-flex h-11 items-center rounded-xl bg-accent px-4 text-sm font-medium text-white">
          Try again
        </button>
        <Link href="/" className="inline-flex h-11 items-center rounded-xl border border-line px-4 text-sm font-medium">
          Home
        </Link>
      </div>
    </div>
  );
}
