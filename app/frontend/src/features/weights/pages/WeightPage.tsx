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
    <main className="border-border-subtle rounded-dashboard-card bg-surface-card p-layout-card border">
      <section aria-labelledby="weight-tracker-title">
        <header className="mb-layout-section">
          <h1
            className="text-dashboard-title text-text-primary leading-none font-bold tracking-tight"
            id="weight-tracker-title"
          >
            {t(isDeletingMode ? "delete.title" : "tracker.title")}
          </h1>
          <p className="text-text-muted mt-3 text-sm leading-6">
            {t(isDeletingMode ? "delete.description" : "tracker.description")}
          </p>
        </header>
        {isDeletingMode ? (
          <WeightDeleteForm
            date={selectedDate}
            onDateChange={setSelectedDate}
            onCancel={() => setIsDeletingMode(false)}
          />
        ) : (
          <>
            <ApiErrorMessage error={mutation.error ?? latestWeightQuery.error} />
            {isSaved ? (
              <p className="text-status-success mb-4 text-sm font-bold" role="status">
                {t("feedback.saved")}
              </p>
            ) : null}
            <div className="gap-layout-section grid min-[620px]:grid-cols-[minmax(0,1fr)_auto] min-[620px]:items-end min-[620px]:gap-4">
              <WeightForm
                date={selectedDate}
                initialWeight={latestWeightQuery.weights[0]?.weight}
                isSubmitting={mutation.isUpserting}
                onSubmit={handleSubmit}
                onDateChange={setSelectedDate}
              />
              <button
                className="h-control-icon rounded-dashboard-control border-status-danger/30 bg-status-danger/10 text-status-danger focus-visible:outline-accent hover:bg-status-danger/15 active:bg-status-danger/15 min-[620px]:w-control-icon grid cursor-pointer place-items-center border text-sm font-bold transition focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                disabled={mutation.isUpserting}
                onClick={() => {
                  setIsSaved(false);
                  setIsDeletingMode(true);
                }}
                title={t("delete.submit")}
                type="button"
              >
                <span className="min-[620px]:sr-only">{t("delete.submit")}</span>
                <span
                  aria-hidden="true"
                  className="bg-status-danger hidden size-6 mask-[url('/bin.png')] mask-contain mask-center mask-no-repeat min-[620px]:block"
                />
              </button>
            </div>
          </>
        )}
      </section>
      <WeightStatsSection />
    </main>
  );
}
