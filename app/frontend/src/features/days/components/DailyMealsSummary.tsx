import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";

import { ApiErrorMessage } from "@/shared/components/ApiErrorMessage";
import { useDeleteMeal } from "@/features/meals/hooks/useDeleteMeal";
import {
  getMealTypeTranslationKey,
  mealTypes,
  type MealType,
} from "@/features/meals/model/mealTypes";

import type { DayMealApiResponse, NutritionApiResponse } from "../api/days.types";

type DailyMealsSummaryProps = {
  meals: DayMealApiResponse[];
  isLoading: boolean;
};

export function DailyMealsSummary({ meals, isLoading }: DailyMealsSummaryProps) {
  const { t } = useTranslation(["days", "common"]);
  const deleteMutation = useDeleteMeal();
  const mealSections = mealTypes
    .map((mealType) => ({
      mealType,
      meals: meals.filter((meal) => meal.meal_type === mealType),
    }))
    .filter(({ meals: mealsForType }) => mealsForType.length > 0);

  return (
    <section
      aria-busy={isLoading}
      aria-labelledby="daily-meals-title"
      className="border-border-subtle rounded-dashboard-card bg-surface-card p-layout-card border"
    >
      <h2 className="text-text-primary text-xl font-bold tracking-tight" id="daily-meals-title">
        {t("meals.title")}
      </h2>
      {isLoading ? (
        <p className="text-text-muted mt-4 text-sm">{t("meals.loading")}</p>
      ) : mealSections.length === 0 ? (
        <p className="text-text-muted mt-4 text-sm">{t("meals.empty_day")}</p>
      ) : (
        <div className="mt-5 grid gap-4">
          {mealSections.map(({ mealType, meals: mealsForType }) => (
            <MealTypeSection
              isDeleting={deleteMutation.isDeleting}
              key={mealType}
              meals={mealsForType}
              mealType={mealType}
              onDelete={(mealId) => void deleteMutation.deleteMeal(mealId)}
            />
          ))}
        </div>
      )}
      <ApiErrorMessage error={deleteMutation.error} />
    </section>
  );
}

type MealTypeSectionProps = {
  mealType: MealType;
  meals: DayMealApiResponse[];
  isDeleting: boolean;
  onDelete: (mealId: number) => void;
};

function MealTypeSection({ mealType, meals, isDeleting, onDelete }: MealTypeSectionProps) {
  const { t } = useTranslation("meals");

  return (
    <section className="grid gap-3">
      <h3 className="text-text-muted text-sm font-extrabold tracking-[0.08em] uppercase">
        {t(getMealTypeTranslationKey(mealType))}
      </h3>
      <ul className="grid gap-3">
        {meals.map((meal) => (
          <li key={meal.id}>
            <MealCard isDeleting={isDeleting} meal={meal} onDelete={onDelete} />
          </li>
        ))}
      </ul>
    </section>
  );
}

type MealCardProps = {
  meal: DayMealApiResponse;
  isDeleting: boolean;
  onDelete: (mealId: number) => void;
};

function MealCard({ meal, isDeleting, onDelete }: MealCardProps) {
  const { i18n, t } = useTranslation(["days", "common"]);
  const language = i18n.resolvedLanguage ?? i18n.language;

  return (
    <article className="border-border-raised rounded-dashboard-control bg-surface-raised p-layout-card-dense border">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <h4 className="text-text-primary font-bold">{meal.food.name}</h4>
          <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1">
            <p className="text-text-muted text-xs">
              {t("meals.quantity", { amount: formatNumber(meal.quantity, language) })}
            </p>
            <MealNutrition language={language} nutrition={meal.nutrition} />
          </div>
        </div>
        <div className="flex shrink-0 gap-2">
          <Link
            className="border-border-subtle text-text-primary focus-visible:outline-accent rounded-dashboard-control hover:bg-surface-soft cursor-pointer border px-3 py-2 text-xs font-bold transition hover:scale-[1.03] focus-visible:outline-2 focus-visible:outline-offset-2"
            to={`/meals/${meal.id}/edit`}
          >
            {t("actions.edit", { ns: "common" })}
          </Link>
          <button
            className="border-status-danger text-status-danger focus-visible:outline-status-danger rounded-dashboard-control hover:bg-status-danger hover:text-text-inverse cursor-pointer border px-3 py-2 text-xs font-bold transition hover:scale-[1.03] focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
            disabled={isDeleting}
            onClick={() => onDelete(meal.id)}
            type="button"
          >
            {t("actions.delete", { ns: "common" })}
          </button>
        </div>
      </div>
    </article>
  );
}

function MealNutrition({
  nutrition,
  language,
}: {
  nutrition: NutritionApiResponse;
  language: string;
}) {
  const { t } = useTranslation("days");
  const values = [
    ["kcal", nutrition.kcal],
    ["protein", nutrition.protein],
    ["carbs", nutrition.carbs],
    ["fat", nutrition.fat],
  ] as const;

  return (
    <dl className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
      {values.map(([name, value]) => (
        <div className="flex items-baseline gap-1" key={name}>
          <dt className="text-text-muted font-bold">{t(`meals.nutrition.${name}`)}:</dt>
          <dd className="text-text-primary font-bold">
            {formatNumber(Number(value), language)} {name === "kcal" ? "kcal" : "g"}
          </dd>
        </div>
      ))}
    </dl>
  );
}

function formatNumber(value: number, language: string): string {
  return new Intl.NumberFormat(language, { maximumFractionDigits: 1 }).format(value);
}
