import { useState } from "react";

import { startGoogleOAuthLogin } from "../api/auth.api";

export function AuthPage() {
  const [isRedirectingToOAuth, setIsRedirectingToOAuth] = useState(false);

  function handleGoogleLogin(): void {
    setIsRedirectingToOAuth(true);
    startGoogleOAuthLogin();
  }

  return (
    <main className="text-text-primary flex min-h-screen items-center justify-center bg-slate-100 px-6 py-12 dark:bg-slate-950">
      <section className="border-border-subtle bg-surface-card w-full max-w-sm rounded-xl border p-6 shadow-sm">
        <h1 className="text-2xl font-bold">Kcal Tracker</h1>
        <p className="text-text-muted mt-2">Sign in or create an account to continue.</p>
        <button
          className="bg-accent mt-6 w-full rounded-lg px-4 py-3 font-semibold text-white disabled:cursor-wait disabled:opacity-60"
          disabled={isRedirectingToOAuth}
          onClick={handleGoogleLogin}
          type="button"
        >
          {isRedirectingToOAuth ? "Redirecting to Google..." : "Continue with Google"}
        </button>
      </section>
    </main>
  );
}
