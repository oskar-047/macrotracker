export function NotFoundPage() {
  return (
    <main className="min-h-screen bg-slate-950 px-6 py-10 text-slate-100">
      <section className="mx-auto flex w-full max-w-3xl flex-col gap-4">
        <p className="text-sm font-semibold tracking-wide text-slate-400 uppercase">Error 404</p>
        <h1 className="text-3xl font-bold tracking-tight">Page not found</h1>
        <p className="text-slate-300">The route you requested does not exist.</p>
      </section>
    </main>
  );
}
