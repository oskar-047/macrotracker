import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Link, useNavigate } from "react-router-dom";

import { ApiErrorMessage } from "@/shared/components/ApiErrorMessage";
import { DeleteConfirmationDialog } from "@/shared/components/DeleteConfirmationDialog";

import { useDeleteCurrentUser } from "../hooks/useDeleteCurrentUser";

export function DeleteAccountPage() {
  const { t } = useTranslation("settings");
  const navigate = useNavigate();
  const mutation = useDeleteCurrentUser();
  const [isDeleteConfirmationOpen, setIsDeleteConfirmationOpen] = useState(false);

  async function handleDeleteCurrentUser() {
    await mutation.deleteCurrentUser();
    navigate("/login", { replace: true });
  }

  return (
    <main>
      <section className="rounded-dashboard-card border-border-subtle bg-surface-card p-layout-card border">
        <header className="border-border-subtle pb-layout-section border-b">
          <h1 className="text-dashboard-title text-text-primary leading-none font-bold tracking-tight">
            {t("delete_account.title")}
          </h1>
        </header>

        <ApiErrorMessage error={mutation.error} />

        <div className="pt-layout-section">
          <p className="text-text-primary font-bold">{t("delete_account.warning")}</p>
          <p className="text-text-muted mt-3 text-sm">{t("delete_account.data")}</p>
          <p className="text-text-muted mt-3 text-sm">{t("delete_account.retention")}</p>
        </div>

        <section
          aria-labelledby="delete-account-export-title"
          className="mt-layout-section rounded-dashboard-panel border-border-subtle bg-surface-soft p-layout-card-compact border"
        >
          <h2 className="text-text-primary text-xl font-bold" id="delete-account-export-title">
            {t("delete_account.export_title")}
          </h2>
          <p className="text-text-muted mt-3 text-sm">{t("delete_account.export_description")}</p>
          <button
            className="h-control-icon rounded-dashboard-control border-border-subtle bg-surface-card text-text-primary hover:bg-surface-raised active:bg-surface-raised focus-visible:outline-accent mt-4 cursor-pointer border px-5 text-sm font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2"
            onClick={() => navigate("/settings/export-data")}
            type="button"
          >
            {t("delete_account.export")}
          </button>
        </section>

        <div className="mt-layout-section grid gap-3 sm:w-fit sm:grid-cols-2">
          <button
            className="bg-status-danger text-text-inverse focus-visible:outline-status-danger h-control-icon rounded-dashboard-control cursor-pointer px-5 text-sm font-bold transition-opacity focus-visible:outline-2 focus-visible:outline-offset-2 enabled:hover:opacity-90 enabled:active:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
            disabled={mutation.isDeleting}
            onClick={() => setIsDeleteConfirmationOpen(true)}
            type="button"
          >
            {mutation.isDeleting ? t("delete_account.deleting") : t("delete_account.submit")}
          </button>
          <Link
            className="h-control-icon rounded-dashboard-control border-border-subtle bg-surface-card text-text-primary hover:bg-surface-raised active:bg-surface-raised focus-visible:outline-accent inline-flex items-center justify-center border px-5 text-sm font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2"
            to="/settings"
          >
            {t("delete_account.back")}
          </Link>
        </div>
      </section>

      {isDeleteConfirmationOpen && (
        <DeleteConfirmationDialog
          message={t("delete_account.confirmation")}
          onCancel={() => setIsDeleteConfirmationOpen(false)}
          onConfirm={() => {
            setIsDeleteConfirmationOpen(false);
            void handleDeleteCurrentUser().catch(() => {
              // The mutation error is displayed above.
            });
          }}
        />
      )}
    </main>
  );
}
