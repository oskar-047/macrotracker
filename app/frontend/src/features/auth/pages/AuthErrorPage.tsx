import { useTranslation } from "react-i18next";
import { Link, useSearchParams } from "react-router-dom";

import { getAuthErrorTranslationKey } from "../model/authErrorCodes";

export function AuthErrorPage() {
  const { t } = useTranslation("common");
  const [searchParams] = useSearchParams();
  const messageKey = getAuthErrorTranslationKey(searchParams.get("code"));

  return (
    <main className="bg-surface-page px-layout-page-inline py-layout-page-block text-text-primary flex min-h-screen items-center justify-center">
      <section
        aria-labelledby="auth-error-title"
        className="rounded-dashboard-card border-border-subtle bg-surface-card p-layout-card w-full max-w-md border"
      >
        <h1 className="text-auth-title font-bold tracking-tight" id="auth-error-title">
          {t("auth.errors.title")}
        </h1>
        <p className="text-auth-description text-text-muted mt-3">{t(messageKey)}</p>
        <Link
          className="mt-layout-section h-control-icon rounded-dashboard-control bg-accent text-text-inverse focus-visible:outline-accent inline-flex w-full items-center justify-center px-5 text-sm font-bold transition hover:scale-[1.01] hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 active:scale-[1.01] active:opacity-90"
          to="/login"
        >
          {t("auth.errors.login_action")}
        </Link>
      </section>
    </main>
  );
}
