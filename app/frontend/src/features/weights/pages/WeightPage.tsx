import { useState } from "react";
import { useTranslation } from "react-i18next";

import { ApiErrorMessage } from "@/shared/components/ApiErrorMessage";
import { getLocalDateString } from "@/shared/lib/date/getLocalDateString";

import type { WeightUpsertApiRequest } from "../api/weights.types";
import { WeightForm } from "../components/WeightForm";
import { WeightStatsSection } from "../components/WeightStatsSection";
import { useUpsertWeight } from "../hooks/useUpsertWeight";
import { useWeights } from "../hooks/useWeights";

export function WeightPage() {
  const { t } = useTranslation("weights");
  const mutation = useUpsertWeight();
  const latestWeightQuery = useWeights({ page: 1, per_page: 1 });
  const [isSaved, setIsSaved] = useState(false);

  async function handleSubmit(data: WeightUpsertApiRequest) {
    setIsSaved(false);
    await mutation.upsertWeight(data);
    setIsSaved(true);
  }

  return (
    <main>
      <section className="border-border-subtle rounded-dashboard-card bg-surface-card p-layout-card border">
        <header className="border-border-subtle pb-layout-section border-b">
          <h1 className="text-dashboard-title text-text-primary leading-none font-bold tracking-tight">
            {t("page.title")}
          </h1>
          <p className="text-text-muted mt-3 text-sm leading-6">{t("page.description")}</p>
        </header>
        <section aria-labelledby="weight-tracker-title" className="pt-layout-section">
          <div className="rounded-dashboard-panel border-border-subtle bg-surface-soft p-layout-card-compact mx-auto max-w-2xl border">
            <h2
              className="text-text-primary text-xl font-bold tracking-tight"
              id="weight-tracker-title"
            >
              {t("tracker.title")}
            </h2>
            <p className="text-text-muted mt-2 text-sm leading-6">{t("tracker.description")}</p>
            <div className="mt-layout-section">
              <ApiErrorMessage error={mutation.error ?? latestWeightQuery.error} />
              {isSaved ? (
                <p className="text-status-success mb-4 text-sm font-bold" role="status">
                  {t("feedback.saved")}
                </p>
              ) : null}
              <WeightForm
                initialDate={getLocalDateString()}
                initialWeight={latestWeightQuery.weights[0]?.weight}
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
