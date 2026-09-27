import { useTranslation } from "react-i18next";

import type { NutritionApiResponse } from "../api/days.types";
import { getObjectiveProgress } from "../lib/getObjectiveProgress";

type MacroNutrientSummaryProps = {
  nutrition: NutritionApiResponse | undefined;
  objectives:
    | {
        protein: string;
        carbs: string;
        fat: string;
      }
    | undefined;
  isLoading: boolean;
};

type MacroName = "protein" | "carbs" | "fat";

type MacroCardConfig = {
  name: MacroName;
  barClassName: string;
  iconTextClassName: string;
  iconSurfaceClassName: string;
};

const macroCards: MacroCardConfig[] = [
  {
    name: "protein",
    barClassName: "bg-nutrient-protein",
    iconTextClassName: "text-nutrient-protein",
    iconSurfaceClassName: "bg-surface-protein-subtle",
  },
  {
    name: "carbs",
    barClassName: "bg-nutrient-carbs",
    iconTextClassName: "text-nutrient-carbs",
    iconSurfaceClassName: "bg-surface-carbs-subtle",
  },
  {
    name: "fat",
    barClassName: "bg-nutrient-fat",
    iconTextClassName: "text-nutrient-fat",
    iconSurfaceClassName: "bg-surface-fat-subtle",
  },
];

export function MacroNutrientSummary({
  nutrition,
  objectives,
  isLoading,
}: MacroNutrientSummaryProps) {
  const { t } = useTranslation("days");

  if (!nutrition || !objectives) {
    return <UnavailableMacroSummary isLoading={isLoading} />;
  }

  return (
    <section aria-labelledby="macronutrients-title">
      <div className="flex items-end justify-between gap-4">
        <h2
          className="text-text-primary text-xl font-bold tracking-tight"
          id="macronutrients-title"
        >
          {t("macronutrients.title")}
        </h2>
      </div>
      <div className="mt-4 grid gap-4 md:grid-cols-3">
        {macroCards.map((macroCard) => (
          <MacroNutrientCard
            config={macroCard}
            consumed={nutrition[macroCard.name]}
            key={macroCard.name}
            objective={objectives[macroCard.name]}
          />
        ))}
      </div>
    </section>
  );
}

function MacroNutrientCard({
  config,
  consumed,
  objective,
}: {
  config: MacroCardConfig;
  consumed: string;
  objective: string;
}) {
  const { i18n, t } = useTranslation("days");
  const progress = getObjectiveProgress(consumed, objective);
  const language = i18n.resolvedLanguage ?? i18n.language;

  if (!progress) {
    return <UnavailableMacroCard config={config} />;
  }

  return (
    <article className="border-border-subtle rounded-dashboard-panel bg-surface-soft p-layout-card-compact border">
      <div className="flex items-center justify-between gap-3">
        <p className="text-text-muted text-xs font-extrabold tracking-[0.08em] uppercase">
          {t(`macronutrients.${config.name}.label`)}
        </p>
        <span
          aria-hidden="true"
          className={`size-icon-macro rounded-dashboard-control grid place-items-center text-xs font-black ${config.iconSurfaceClassName} ${config.iconTextClassName}`}
        >
          {t(`macronutrients.${config.name}.short_label`)}
        </span>
      </div>
      <p className="text-text-primary mt-5 flex items-baseline gap-1">
        <strong className="text-dashboard-macro-metric leading-none tracking-tight">
          {formatGrams(progress.consumed, language)}
        </strong>
        <span className="text-text-muted text-xs font-bold">
          / {formatGrams(progress.objective, language)} <span translate="no">g</span>
        </span>
      </p>
      <div
        aria-label={t(`macronutrients.${config.name}.label`)}
        className="h-progress-macro-track bg-progress-track mt-5 overflow-hidden rounded-full"
        role="progressbar"
        aria-valuemax={progress.objective}
        aria-valuemin={0}
        aria-valuenow={Math.min(progress.consumed, progress.objective)}
        aria-valuetext={t("macronutrients.progress_label", {
          consumed: formatGrams(progress.consumed, language),
          objective: formatGrams(progress.objective, language),
        })}
      >
        <div
          className={`h-full rounded-full ${config.barClassName}`}
          style={{ width: `${progress.completion * 100}%` }}
        />
      </div>
      <p className="text-text-muted mt-3 text-xs">
        {progress.completion === 1
          ? t("macronutrients.objective_completed")
          : t("macronutrients.remaining", { amount: formatGrams(progress.remaining, language) })}
      </p>
    </article>
  );
}

function UnavailableMacroCard({ config }: { config: MacroCardConfig }) {
  const { t } = useTranslation("days");

  return (
    <article className="border-border-subtle rounded-dashboard-panel bg-surface-soft p-layout-card-compact border">
      <p className="text-text-muted text-xs font-extrabold tracking-[0.08em] uppercase">
        {t(`macronutrients.${config.name}.label`)}
      </p>
      <p className="text-text-muted mt-5 text-sm">{t("macronutrients.goal_missing")}</p>
    </article>
  );
}

function UnavailableMacroSummary({ isLoading }: Pick<MacroNutrientSummaryProps, "isLoading">) {
  const { t } = useTranslation("days");
  const message = isLoading ? t("macronutrients.loading") : t("macronutrients.goal_missing");

  return (
    <section aria-busy={isLoading} aria-labelledby="macronutrients-title">
      <h2 className="text-text-primary text-xl font-bold tracking-tight" id="macronutrients-title">
        {t("macronutrients.title")}
      </h2>
      <p className="text-text-muted mt-4 text-sm">{message}</p>
    </section>
  );
}

function formatGrams(value: number, language: string): string {
  return new Intl.NumberFormat(language, { maximumFractionDigits: 0 }).format(value);
}
