export function DatabaseSetup() {
  return (
    <main className="mx-auto flex min-h-[70vh] max-w-lg flex-col justify-center px-4 py-16">
      <p className="text-sm font-medium text-accent">Database</p>
      <h1 className="mt-2 font-display text-3xl font-semibold text-ink">PostgreSQL is not ready</h1>
      <p className="mt-3 text-sm leading-6 text-muted">
        Copy <code className="text-ink">.env.example</code> to <code className="text-ink">.env</code>, set{" "}
        <code className="text-ink">DATABASE_URL</code>, then run <code className="text-ink">npm run db:push</code>. The
        career catalog loads the first time you sign in.
      </p>
    </main>
  );
}
