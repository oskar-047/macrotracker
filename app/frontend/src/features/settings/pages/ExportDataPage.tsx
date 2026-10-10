import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";

import { ApiErrorMessage } from "@/shared/components/ApiErrorMessage";

import { useExportCurrentUser } from "../hooks/useExportCurrentUser";

export function ExportDataPage() {
  const { t } = useTranslation("settings");
  const mutation = useExportCurrentUser();

  return (
    <main>
      <section className="rounded-dashboard-card border-border-subtle bg-surface-card p-layout-card border">
        <header className="border-border-subtle pb-layout-section border-b">
          <h1 className="text-dashboard-title text-text-primary leading-none font-bold tracking-tight">
            {t("export_data.title")}
          </h1>
        </header>

        <ApiErrorMessage error={mutation.error} />

        <p className="text-text-muted pt-layout-section text-sm">{t("export_data.data")}</p>

        <div className="mt-layout-section grid gap-3 sm:w-fit sm:grid-cols-2">
          <button
            className="h-control-icon rounded-dashboard-control bg-accent text-text-inverse focus-visible:outline-accent cursor-pointer px-5 text-sm font-bold transition-opacity focus-visible:outline-2 focus-visible:outline-offset-2 enabled:hover:opacity-90 enabled:active:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
            disabled={mutation.isExporting}
            onClick={() => {
              void mutation.exportCurrentUser().catch(() => {
                // The mutation error is displayed above.
              });
            }}
            type="button"
          >
            {mutation.isExporting ? t("export_data.exporting") : t("export_data.submit")}
          </button>
          <Link
            className="h-control-icon rounded-dashboard-control border-border-subtle bg-surface-card text-text-primary hover:bg-surface-raised active:bg-surface-raised focus-visible:outline-accent inline-flex items-center justify-center border px-5 text-sm font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2"
            to="/settings"
          >
            {t("export_data.back")}
          </Link>
        </div>
      </section>
    </main>
  );
}
