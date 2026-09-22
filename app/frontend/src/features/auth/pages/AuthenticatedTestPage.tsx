import { useNavigate } from "react-router-dom";

import { useLogout } from "../hooks/useLogout";

export function AuthenticatedTestPage() {
  const navigate = useNavigate();
  const { trigger, error, isMutating } = useLogout();

  async function handleLogout() {
    try {
      await trigger();
      navigate("/login", { replace: true });
    } catch {
      // error available at "error"
    }
  }

  return (
    <main className="text-text-primary flex min-h-screen items-center justify-center bg-slate-100 px-6 py-12 dark:bg-slate-950">
      <section className="border-border-subtle bg-surface-card flex flex-col items-center rounded-xl border p-6 shadow-sm">
        <h1 className="text-2xl font-bold">ESTAS AUTENTICADO</h1>
        <button
          className="bg-accent mt-6 rounded-lg px-4 py-3 font-semibold text-white disabled:cursor-wait disabled:opacity-60"
          disabled={isMutating}
          onClick={handleLogout}
          type="button"
        >
          {isMutating ? "CERRANDO SESION..." : "CERRAR SESION"}
        </button>
        {error ? (
          <p className="mt-4 text-sm text-red-600" role="alert">
            An error ocurred
          </p>
        ) : null}
      </section>
    </main>
  );
}
