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
    <div className="gap-layout-summary grid items-center lg:grid-cols-[minmax(0,1fr)_minmax(17rem,0.72fr)]">
      <div className="gap-layout-summary flex flex-col items-center sm:flex-row sm:items-center">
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
          <p className="text-text-muted text-xs font-extrabold tracking-[0.08em] uppercase">
            {t("calories.consumed_label")}
          </p>
          <h2 className="text-text-primary mt-2 text-3xl font-bold tracking-tight">
            {t("calories.objective_progress", { progress: progress.percentage })}
          </h2>
        </div>
      </div>
      <aside className="border-border-kcal-subtle rounded-dashboard-panel bg-surface-kcal-subtle p-layout-card-compact border">
        <p className="text-text-muted text-xs font-extrabold tracking-[0.08em] uppercase">
          {t(progress.isOverObjective ? "calories.overage_label" : "calories.remaining_label")}
        </p>
        <strong
          className={`text-dashboard-metric mt-3 block leading-none tracking-tight ${
            progress.isOverObjective ? "text-status-danger" : "text-nutrient-kcal"
          }`}
        >
          {remainingLabel}
        </strong>
        <p className="text-text-muted mt-3 text-xs leading-5">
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
    <div aria-busy={isLoading} className="py-layout-section grid place-items-center text-center">
      <p className="text-text-muted text-sm">{message}</p>
    </div>
  );
}

function formatKcal(value: number, language: string): string {
  return new Intl.NumberFormat(language, { maximumFractionDigits: 0 }).format(value);
}
