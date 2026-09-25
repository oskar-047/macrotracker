import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";

export function SessionExpiredPage() {
  const { t } = useTranslation("common");

  return (
    <main className="flex min-h-screen items-center justify-center bg-surface-page px-layout-page-inline py-layout-page-block text-text-primary">
      <section className="w-full max-w-md rounded-dashboard-card border border-border-subtle bg-surface-card p-layout-card">
        <h1 className="text-auth-title font-bold tracking-tight">{t("session_expired.title")}</h1>
        <p className="mt-3 text-auth-description text-text-muted">
          {t("session_expired.description")}
        </p>
        <Link
          className="mt-layout-section inline-flex h-control-icon w-full items-center justify-center rounded-dashboard-control bg-accent px-5 text-sm font-bold text-text-inverse transition hover:scale-[1.01] hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          to="/login"
        >
          {t("session_expired.login_action")}
        </Link>
      </section>
    </main>
  );
}
