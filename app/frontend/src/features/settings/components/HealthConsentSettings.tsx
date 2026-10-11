import { useState } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";
import { DeleteConfirmationDialog } from "@/shared/components/DeleteConfirmationDialog";

export function HealthConsentSettings() {
  const { t } = useTranslation("common");
  const navigate = useNavigate();
  const [confirmationOpen, setConfirmationOpen] = useState(false);

  return (
    <section
      aria-labelledby="health-consent-title"
      className="mt-layout-section rounded-dashboard-panel border-border-subtle bg-surface-soft p-layout-card-compact border"
    >
      <h2 className="text-text-primary text-xl font-bold" id="health-consent-title">
        {t("consent.settings_title")}
      </h2>
      <p className="text-text-muted mt-4 text-sm">{t("consent.withdrawal_notice")}</p>
      <button
        className="bg-status-danger text-text-inverse focus-visible:outline-status-danger rounded-dashboard-control mt-4 block cursor-pointer px-5 py-3 font-bold hover:opacity-90 active:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
        onClick={() => setConfirmationOpen(true)}
        type="button"
      >
        {t("consent.withdraw")}
      </button>
      {confirmationOpen && (
        <DeleteConfirmationDialog
          confirmLabel={t("consent.continue_to_deletion")}
          message={t("consent.withdraw_confirmation")}
          onCancel={() => setConfirmationOpen(false)}
          onConfirm={() => {
            setConfirmationOpen(false);
            navigate("/settings/delete-account");
          }}
        />
      )}
    </section>
  );
}
