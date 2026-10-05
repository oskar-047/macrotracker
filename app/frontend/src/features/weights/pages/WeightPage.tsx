import { useState } from "react";
import { useTranslation } from "react-i18next";

import { ApiErrorMessage } from "@/shared/components/ApiErrorMessage";
import { getLocalDateString } from "@/shared/lib/date/getLocalDateString";

import type { WeightUpsertApiRequest } from "../api/weights.types";
import { WeightDeleteForm } from "../components/WeightDeleteForm";
import { WeightForm } from "../components/WeightForm";
import { WeightStatsSection } from "../components/WeightStatsSection";
import { useUpsertWeight } from "../hooks/useUpsertWeight";
import { useWeights } from "../hooks/useWeights";

export function WeightPage() {
  const { t } = useTranslation("weights");
  const mutation = useUpsertWeight();
  // Last weight tracked
  const latestWeightQuery = useWeights({ page: 1, per_page: 1 });
  const [isSaved, setIsSaved] = useState(false);
  const [isDeletingMode, setIsDeletingMode] = useState(false);
  const [selectedDate, setSelectedDate] = useState(getLocalDateString());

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
              {t(isDeletingMode ? "delete.title" : "tracker.title")}
            </h2>
            <p className="text-text-muted mt-2 text-sm leading-6">
              {t(isDeletingMode ? "delete.description" : "tracker.description")}
            </p>
            <div className="mt-layout-section">
              {!isDeletingMode ? (
                <ApiErrorMessage error={mutation.error ?? latestWeightQuery.error} />
              ) : null}
              {!isDeletingMode && isSaved ? (
                <p className="text-status-success mb-4 text-sm font-bold" role="status">
                  {t("feedback.saved")}
                </p>
              ) : null}
              {/* Renders deletion form or upset form */}
              {isDeletingMode ? (
                <WeightDeleteForm
                  date={selectedDate}
                  onDateChange={setSelectedDate}
                  onCancel={() => setIsDeletingMode(false)}
                />
              ) : (
                <>
                  {/* UPSERT FORM */}
                  <WeightForm
                    date={selectedDate}
                    initialWeight={latestWeightQuery.weights[0]?.weight}
                    isSubmitting={mutation.isUpserting}
                    onSubmit={handleSubmit}
                    onDateChange={setSelectedDate}
                  />
                  {/* Switch to delete mode */}
                  <button
                    className="h-control-icon rounded-dashboard-control border-status-danger/30 bg-status-danger/10 text-status-danger focus-visible:outline-accent mt-layout-section hover:bg-status-danger/15 w-full cursor-pointer border px-5 text-sm font-bold transition focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                    disabled={mutation.isUpserting}
                    onClick={() => {
                      setIsSaved(false);
                      setIsDeletingMode(true);
                    }}
                    type="button"
                  >
                    {t("delete.submit")}
                  </button>
                </>
              )}
            </div>
          </div>
        </section>
        <WeightStatsSection />
      </section>
    </main>
  );
}
