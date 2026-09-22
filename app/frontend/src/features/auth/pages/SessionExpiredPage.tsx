import { Link } from "react-router-dom";

export function SessionExpiredPage() {
  return (
    <main className="text-text-primary flex min-h-screen items-center justify-center bg-slate-100 px-6 py-12 dark:bg-slate-950">
      <section className="border-border-subtle bg-surface-card w-full max-w-sm rounded-xl border p-6 shadow-sm">
        <h1 className="text-2xl font-bold">Your session has expired</h1>
        <p className="text-text-muted mt-2">
          Please sign in again to continue.
        </p>
        <Link
          className="bg-accent mt-6 block w-full rounded-lg px-4 py-3 text-center font-semibold text-white"
          to="/login"
        >
          Go to login
        </Link>
      </section>
    </main>
  );
}
