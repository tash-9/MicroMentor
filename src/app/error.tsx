"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AppError } from "@/lib/errors";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  const isForbidden = error instanceof AppError && error.status === 403;
  const isExpertGate =
    isForbidden || error.message === "Expert access required" || error.message.includes("Expert access");

  return (
    <div className="mx-auto max-w-lg px-4 py-16 text-center">
      <h1 className="font-display text-3xl text-ink">
        {isExpertGate ? "Become an expert first" : "Something went wrong"}
      </h1>
      <p className="mt-3 text-muted">
        {isExpertGate
          ? "Your account is signed in as a customer. Finish onboarding to open the expert dashboard."
          : "Please try again. If this keeps happening, return home."}
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        {isExpertGate ? (
          <Link
            href="/become-expert"
            className="inline-flex h-11 items-center rounded-xl bg-accent px-4 text-sm font-medium text-white"
          >
            Become an expert
          </Link>
        ) : (
          <button
            type="button"
            onClick={reset}
            className="inline-flex h-11 items-center rounded-xl bg-accent px-4 text-sm font-medium text-white"
          >
            Try again
          </button>
        )}
        <Link
          href="/dashboard"
          className="inline-flex h-11 items-center rounded-xl border border-line px-4 text-sm font-medium text-ink"
        >
          Customer dashboard
        </Link>
      </div>
    </div>
  );
}
