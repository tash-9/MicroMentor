"use client";

import Link from "next/link";
import { Show, SignInButton, UserButton } from "@clerk/nextjs";
import { useState } from "react";

const links = [
  { href: "/explore", label: "Explore" },
  { href: "/become-expert", label: "Become Expert" },
];

export function SiteHeader() {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-line/70 bg-background/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link href="/" className="font-display text-xl tracking-tight text-ink">
          MicroMentor
        </Link>

        <nav className="hidden items-center gap-6 md:flex">
          {links.map((l) => (
            <Link key={l.href} href={l.href} className="text-sm font-medium text-muted hover:text-ink">
              {l.label}
            </Link>
          ))}
          <Show when="signed-in">
            <Link href="/dashboard" className="text-sm font-medium text-muted hover:text-ink">
              Dashboard
            </Link>
            <Link href="/expert/dashboard" className="text-sm font-medium text-muted hover:text-ink">
              Expert
            </Link>
          </Show>
        </nav>

        <div className="flex items-center gap-2">
          <Show when="signed-out">
            <SignInButton mode="modal">
              <button className="hidden h-10 rounded-xl px-3 text-sm font-medium text-ink hover:bg-slate-100 sm:inline-flex sm:items-center">
                Sign in
              </button>
            </SignInButton>
            <SignInButton mode="modal">
              <button className="inline-flex h-10 items-center rounded-xl bg-accent px-4 text-sm font-medium text-white hover:bg-accent-hover">
                Get started
              </button>
            </SignInButton>
          </Show>
          <Show when="signed-in">
            <UserButton />
          </Show>
          <button
            type="button"
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-line md:hidden"
            aria-label="Toggle menu"
            onClick={() => setOpen((v) => !v)}
          >
            <span className="text-lg">{open ? "×" : "☰"}</span>
          </button>
        </div>
      </div>

      {open ? (
        <div className="border-t border-line bg-card px-4 py-3 md:hidden">
          <div className="flex flex-col gap-2">
            {links.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className="rounded-lg px-2 py-2 text-sm font-medium text-ink"
                onClick={() => setOpen(false)}
              >
                {l.label}
              </Link>
            ))}
            <Show when="signed-in">
              <Link href="/dashboard" className="rounded-lg px-2 py-2 text-sm font-medium text-ink" onClick={() => setOpen(false)}>
                Dashboard
              </Link>
              <Link
                href="/expert/dashboard"
                className="rounded-lg px-2 py-2 text-sm font-medium text-ink"
                onClick={() => setOpen(false)}
              >
                Expert dashboard
              </Link>
            </Show>
          </div>
        </div>
      ) : null}
    </header>
  );
}
