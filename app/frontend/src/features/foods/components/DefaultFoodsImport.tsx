import { useState } from "react";
import { useTranslation } from "react-i18next";

import { ConfirmationDialog } from "@/shared/components/ConfirmationDialog";

import type { FoodImportApiRequest } from "../api/foods.types";

const DEFAULT_FOOD_COUNT = 150;

type DefaultFoodsImportProps = {
  onImport: (data: FoodImportApiRequest) => Promise<void>;
  isImporting: boolean;
  error: unknown;
  onSkip?: () => void;
};

export function DefaultFoodsImport({
  onImport,
  isImporting,
  error,
  onSkip,
}: DefaultFoodsImportProps) {
  const { t, i18n } = useTranslation("foods");
  const [confirmationOpen, setConfirmationOpen] = useState(false);
  const [language, setLanguage] = useState<FoodImportApiRequest["language"]>(() =>
    (i18n.resolvedLanguage ?? i18n.language).split("-")[0] === "es" ? "es" : "en",
  );

  return (
    <form
      className="mt-4 grid gap-4"
      onSubmit={(event) => {
        event.preventDefault();
        if (!isImporting) setConfirmationOpen(true);
      }}
    >
      <p className="text-text-muted text-sm leading-6">
        {t("import.description")}
        {onSkip ? ` ${t("import.skip_hint")}` : null}
      </p>
      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-end">
        <label className="grid gap-2 text-sm font-bold">
          {t("import.language_label")}
          <select
            className="h-control-icon rounded-dashboard-control border-border-subtle bg-surface-card text-text-primary focus-visible:outline-accent cursor-pointer border px-3 font-normal focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
            disabled={isImporting}
            onChange={(event) => setLanguage(event.target.value === "es" ? "es" : "en")}
            value={language}
          >
            <option value="es">{t("import.language_es")}</option>
            <option value="en">{t("import.language_en")}</option>
          </select>
        </label>
        <button
          className="h-control-icon rounded-dashboard-control bg-accent text-text-inverse focus-visible:outline-accent cursor-pointer px-5 text-sm font-bold transition-opacity focus-visible:outline-2 focus-visible:outline-offset-2 enabled:hover:opacity-90 enabled:active:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
          disabled={isImporting}
          type="submit"
        >
          {t(isImporting ? "import.submitting" : "import.submit")}
        </button>
        {onSkip ? (
          <button
            className="h-control-icon rounded-dashboard-control border-border-subtle bg-surface-card text-text-primary focus-visible:outline-accent enabled:hover:bg-surface-raised enabled:active:bg-surface-raised cursor-pointer border px-5 text-sm font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
            disabled={isImporting}
            onClick={onSkip}
            type="button"
          >
            {t("import.skip")}
          </button>
        ) : null}
      </div>
      {error ? (
        <p className="text-status-danger text-sm" role="alert">
          {t("import.error")}
        </p>
      ) : null}
      {confirmationOpen && (
        <ConfirmationDialog
          title={t("import.confirm_title", { count: DEFAULT_FOOD_COUNT })}
          message={t("import.confirm_message", { language: t(`import.language_${language}`) })}
          confirmLabel={t("import.confirm")}
          onCancel={() => setConfirmationOpen(false)}
          onConfirm={() => {
            setConfirmationOpen(false);
            void onImport({ language });
          }}
        />
      )}
    </form>
  );
}
