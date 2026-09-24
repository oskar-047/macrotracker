import { useState } from "react";
import { useTranslation } from "react-i18next";

import { ApiErrorMessage } from "@/shared/components/ApiErrorMessage";
import { getLocalDateString } from "@/shared/lib/date/getLocalDateString";

import type { WeightUpsertApiRequest } from "../api/weights.types";
import { WeightForm } from "../components/WeightForm";
import { WeightStatsSection } from "../components/WeightStatsSection";
import { useUpsertWeight } from "../hooks/useUpsertWeight";

export function WeightPage() {
  const { t } = useTranslation("weights");
  const mutation = useUpsertWeight();
  const [isSaved, setIsSaved] = useState(false);

  async function handleSubmit(data: WeightUpsertApiRequest) {
    setIsSaved(false);
    await mutation.upsertWeight(data);
    setIsSaved(true);
  }

  return (
    <main>
      <section className="border-border-subtle rounded-dashboard-card border bg-surface-card p-layout-card">
        <header className="border-b border-border-subtle pb-layout-section">
          <h1 className="text-dashboard-title leading-none font-bold tracking-tight text-text-primary">
            {t("page.title")}
          </h1>
          <p className="mt-3 text-sm leading-6 text-text-muted">{t("page.description")}</p>
        </header>
        <section aria-labelledby="weight-tracker-title" className="pt-layout-section">
          <div className="mx-auto max-w-2xl rounded-dashboard-panel border border-border-subtle bg-surface-soft p-layout-card-compact">
            <h2
              className="text-xl font-bold tracking-tight text-text-primary"
              id="weight-tracker-title"
            >
              {t("tracker.title")}
            </h2>
            <p className="mt-2 text-sm leading-6 text-text-muted">{t("tracker.description")}</p>
            <div className="mt-layout-section">
              <ApiErrorMessage error={mutation.error} />
              {isSaved ? (
                <p className="mb-4 text-sm font-bold text-status-success" role="status">
                  {t("feedback.saved")}
                </p>
              ) : null}
              <WeightForm
                initialDate={getLocalDateString()}
                isSubmitting={mutation.isUpserting}
                onSubmit={handleSubmit}
              />
            </div>
          </div>
        </section>
        <WeightStatsSection />
      </section>
    </main>
  );
}
