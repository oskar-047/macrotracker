import { useTranslation } from "react-i18next";

import { getObjectiveProgress } from "../lib/getObjectiveProgress";
import { CalorieProgressRing } from "./CalorieProgressRing";

type DailyCalorieSummaryProps = {
  consumedKcal: string | undefined;
  objectiveKcal: string | undefined;
  isLoading: boolean;
};

export function DailyCalorieSummary({
  consumedKcal,
  objectiveKcal,
  isLoading,
}: DailyCalorieSummaryProps) {
  const { i18n, t } = useTranslation("days");
  const progress = getObjectiveProgress(consumedKcal, objectiveKcal);

  if (!progress) {
    return <UnavailableCalorieSummary isLoading={isLoading} />;
  }

  const consumedLabel = formatKcal(progress.consumed, i18n.resolvedLanguage ?? i18n.language);
  const objectiveLabel = formatKcal(progress.objective, i18n.resolvedLanguage ?? i18n.language);
  const remainingLabel = formatKcal(
    progress.isOverObjective ? progress.overage : progress.remaining,
    i18n.resolvedLanguage ?? i18n.language,
  );
  const overageProgress = (progress.overage / progress.objective) * 100;

  return (
    <div className="grid items-center gap-layout-summary lg:grid-cols-[minmax(0,1fr)_minmax(17rem,0.72fr)]">
      <div className="flex flex-col items-center gap-layout-summary sm:flex-row sm:items-center">
        <CalorieProgressRing
          ariaLabel={t("calories.progress_label", {
            consumed: consumedLabel,
            objective: objectiveLabel,
          })}
          consumedLabel={consumedLabel}
          objectiveLabel={objectiveLabel}
          overageProgress={overageProgress}
          progress={progress.completion * 100}
        />
        <div className="max-w-sm text-center sm:text-left">
          <p className="text-xs font-extrabold tracking-[0.08em] text-text-muted uppercase">
            {t("calories.consumed_label")}
          </p>
          <h2 className="mt-2 text-3xl font-bold tracking-tight text-text-primary">
            {t("calories.objective_progress", { progress: progress.percentage })}
          </h2>
        </div>
      </div>
      <aside className="border-border-kcal-subtle rounded-dashboard-panel border bg-surface-kcal-subtle p-layout-card-compact">
        <p className="text-xs font-extrabold tracking-[0.08em] text-text-muted uppercase">
          {t(progress.isOverObjective ? "calories.overage_label" : "calories.remaining_label")}
        </p>
        <strong
          className={`mt-3 block text-dashboard-metric leading-none tracking-tight ${
            progress.isOverObjective ? "text-status-danger" : "text-nutrient-kcal"
          }`}
        >
          {remainingLabel}
        </strong>
        <p className="mt-3 text-xs leading-5 text-text-muted">
          {progress.isOverObjective
            ? t("calories.over_objective", { amount: remainingLabel })
            : t("calories.available", { amount: remainingLabel })}
        </p>
      </aside>
    </div>
  );
}

function UnavailableCalorieSummary({ isLoading }: Pick<DailyCalorieSummaryProps, "isLoading">) {
  const { t } = useTranslation("days");
  const message = isLoading ? t("calories.loading") : t("calories.goal_missing");

  return (
    <div aria-busy={isLoading} className="grid place-items-center py-layout-section text-center">
      <p className="text-sm text-text-muted">{message}</p>
    </div>
  );
}

function formatKcal(value: number, language: string): string {
  return new Intl.NumberFormat(language, { maximumFractionDigits: 0 }).format(value);
}
