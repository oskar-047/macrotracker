import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";

export function SessionExpiredPage() {
  const { t } = useTranslation("common");

  return (
    <main className="bg-surface-page px-layout-page-inline py-layout-page-block text-text-primary flex min-h-screen items-center justify-center">
      <section className="rounded-dashboard-card border-border-subtle bg-surface-card p-layout-card w-full max-w-md border">
        <h1 className="text-auth-title font-bold tracking-tight">{t("session_expired.title")}</h1>
        <p className="text-auth-description text-text-muted mt-3">
          {t("session_expired.description")}
        </p>
        <Link
          className="mt-layout-section h-control-icon rounded-dashboard-control bg-accent text-text-inverse focus-visible:outline-accent inline-flex w-full items-center justify-center px-5 text-sm font-bold transition hover:scale-[1.01] hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 active:scale-[1.01] active:opacity-90"
          to="/login"
        >
          {t("session_expired.login_action")}
        </Link>
      </section>
    </main>
  );
}
