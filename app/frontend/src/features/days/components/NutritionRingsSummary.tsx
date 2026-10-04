import { useTranslation } from "react-i18next";

import type { NutritionApiResponse } from "../api/days.types";
import { getObjectiveProgress } from "../lib/getObjectiveProgress";
import { NutrientProgressRing } from "./NutrientProgressRing";

type NutritionRingsSummaryProps = {
  nutrition: NutritionApiResponse | undefined;
  objectives: { kcal: string; protein: string; carbs: string; fat: string } | undefined;
  isLoading: boolean;
};

const macros = ["protein", "carbs", "fat"] as const;

export function NutritionRingsSummary(props: NutritionRingsSummaryProps) {
  return (
    <div className="gap-chart-nutrition-section-gap grid justify-items-center">
      <NutrientRing {...props} name="kcal" />
      <div className="max-w-chart-nutrition-macro-row gap-chart-nutrition-row-gap grid w-full grid-cols-3 items-start">
        {macros.map((macro) => (
          <NutrientRing {...props} name={macro} key={macro} />
        ))}
      </div>
    </div>
  );
}

function NutrientRing({
  nutrition,
  objectives,
  isLoading,
  name,
}: NutritionRingsSummaryProps & {
  name: "kcal" | "protein" | "carbs" | "fat";
}) {
  const { i18n, t } = useTranslation("days");
  const isKcal = name === "kcal";
  const progress = getObjectiveProgress(nutrition?.[name], objectives?.[name]);
  const format = (value: number) =>
    new Intl.NumberFormat(i18n.resolvedLanguage ?? i18n.language, {
      maximumFractionDigits: 0,
    }).format(value);

  return (
    <section
      aria-busy={isLoading}
      className="grid w-full min-w-0 justify-items-center gap-3 sm:gap-4"
    >
      <h2
        className={`text-text-primary max-w-full text-center font-bold ${
          isKcal
            ? "text-nutrition-calorie-title"
            : "text-nutrition-macro-title flex min-h-[2.5em] items-center justify-center leading-tight whitespace-nowrap"
        }`}
      >
        {isKcal ? <span translate="no">kcal</span> : t(`macronutrients.${name}.label`)}
      </h2>
      {progress ? (
        <>
          <NutrientProgressRing
            ariaLabel={`${t(isKcal ? "calories.progress_label" : "macronutrients.progress_label", {
              consumed: format(progress.consumed),
              objective: format(progress.objective),
            })} ${isKcal ? "kcal" : "g"}`}
            size={isKcal ? "large" : "small"}
            nutrient={name}
            consumedLabel={format(progress.consumed)}
            objectiveLabel={format(progress.objective)}
            overageProgress={(progress.overage / progress.objective) * 100}
            progress={progress.completion * 100}
            unit=""
          />
          <p
            className={`text-text-primary text-center font-bold ${
              isKcal ? "text-nutrition-calorie-status" : "text-nutrition-macro-status"
            }`}
          >
            {progress.isOverObjective ? `${t("nutrition.excess_label")} ` : null}
            {format(progress.isOverObjective ? progress.overage : progress.remaining)}{" "}
            <span translate="no">{isKcal ? "kcal" : "g"}</span>
            {!progress.isOverObjective ? ` ${t("nutrition.remaining_label")}` : null}
          </p>
        </>
      ) : (
        <p className="text-text-muted text-center text-xs sm:text-sm">
          {t(`${isKcal ? "calories" : "macronutrients"}.${isLoading ? "loading" : "goal_missing"}`)}
        </p>
      )}
    </section>
  );
}
