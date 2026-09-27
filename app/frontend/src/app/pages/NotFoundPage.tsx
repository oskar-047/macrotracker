import { useTranslation } from "react-i18next";

export function NotFoundPage() {
  const { t } = useTranslation("common");

  return (
    <main className="bg-surface-page px-layout-page-inline py-layout-page-block text-text-primary min-h-screen">
      <section className="mx-auto flex w-full max-w-3xl flex-col gap-4">
        <p className="text-text-muted text-sm font-semibold tracking-wide uppercase">
          {t("not_found.error")}
        </p>
        <h1 className="text-3xl font-bold tracking-tight">{t("not_found.title")}</h1>
        <p className="text-text-muted">{t("not_found.description")}</p>
      </section>
    </main>
  );
}
