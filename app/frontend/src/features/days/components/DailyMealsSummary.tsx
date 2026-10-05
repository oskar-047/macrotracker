import { useState, type ReactNode } from "react";
import { useTranslation } from "react-i18next";

import { ApiErrorMessage } from "@/shared/components/ApiErrorMessage";
import { DeleteConfirmationDialog } from "@/shared/components/DeleteConfirmationDialog";
import { useDeleteMeal } from "@/features/meals/hooks/useDeleteMeal";
import { usePatchMeal } from "@/features/meals/hooks/usePatchMeal";
import { MealEditForm } from "@/features/meals/components/MealEditForm";
import {
  getMealTypeTranslationKey,
  mealTypes,
  type MealType,
} from "@/features/meals/model/mealTypes";

import type { DayMealApiResponse, NutritionApiResponse } from "../api/days.types";

type DailyMealsSummaryProps = {
  meals: DayMealApiResponse[];
  isLoading: boolean;
  dateNavigator?: ReactNode;
};

export function DailyMealsSummary({ meals, isLoading, dateNavigator }: DailyMealsSummaryProps) {
  const { i18n, t } = useTranslation("days");
  const deleteMutation = useDeleteMeal();
  const [mealToDelete, setMealToDelete] = useState<DayMealApiResponse | null>(null);
  const mealSections = mealTypes
    .map((mealType) => ({
      mealType,
      meals: meals.filter((meal) => meal.meal_type === mealType),
    }))
    .filter(({ meals: mealsForType }) => mealsForType.length > 0);

  return (
    <section aria-busy={isLoading} aria-labelledby="daily-meals-title" className="grid gap-4">
      <h2 className="text-text-primary text-xl font-bold tracking-tight" id="daily-meals-title">
        {t("meals.title")}
      </h2>
      {dateNavigator ? (
        <div className="border-border-subtle rounded-dashboard-panel bg-surface-card p-layout-card-dense border">
          {dateNavigator}
        </div>
      ) : null}
      <div className="border-border-subtle rounded-dashboard-card bg-surface-card p-layout-card border">
        {isLoading ? (
          <p className="text-text-muted text-sm">{t("meals.loading")}</p>
        ) : mealSections.length === 0 ? (
          <p className="text-text-muted text-sm">{t("meals.empty_day")}</p>
        ) : (
          <div className="grid gap-4">
            {mealSections.map(({ mealType, meals: mealsForType }) => (
              <MealTypeSection
                isDeleting={deleteMutation.isDeleting}
                key={mealType}
                meals={mealsForType}
                mealType={mealType}
                onDelete={(mealId) => {
                  setMealToDelete(meals.find((meal) => meal.id === mealId) ?? null);
                }}
              />
            ))}
          </div>
        )}
        <ApiErrorMessage error={deleteMutation.error} />
      </div>
      {mealToDelete && (
        <DeleteConfirmationDialog
          message={t("meals.delete_confirmation", {
            name: mealToDelete.food.name,
            amount: formatNumber(mealToDelete.quantity, i18n.resolvedLanguage ?? i18n.language),
          })}
          onCancel={() => setMealToDelete(null)}
          onConfirm={() => {
            setMealToDelete(null);
            void deleteMutation.deleteMeal(mealToDelete.id).catch(() => {
              // The mutation error is displayed above.
            });
          }}
        />
      )}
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
  const { i18n, t } = useTranslation("days");
  const language = i18n.resolvedLanguage ?? i18n.language;
  const [isEditing, setIsEditing] = useState(false);
  const mealMutation = usePatchMeal(meal.meal_date);
  const [editSession, setEditSession] = useState(0);
  const editorId = `meal-editor-${meal.id}`;

  return (
    <article
      aria-busy={mealMutation.isPatching}
      className={`rounded-dashboard-control p-layout-card-dense cursor-pointer border transition hover:scale-[1.01] active:scale-[1.01] motion-reduce:transition-none ${
        meal.consumed
          ? "border-status-success bg-surface-meal-consumed"
          : "border-border-raised bg-surface-raised"
      }`}
      onClick={(event) => {
        if (
          (event.target as HTMLElement).closest("button, form") ||
          isDeleting ||
          mealMutation.isPatching
        ) {
          return;
        }
        void mealMutation
          .patchMeal({ mealId: meal.id, data: { consumed: !meal.consumed } })
          .catch(() => {
            // The mutation error is displayed below.
          });
      }}
    >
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
          <button
            aria-controls={editorId}
            aria-expanded={isEditing}
            className="border-border-subtle text-text-primary focus-visible:outline-accent rounded-dashboard-control hover:bg-surface-soft active:bg-surface-soft cursor-pointer border px-3 py-2 text-xs font-bold transition hover:scale-[1.03] focus-visible:outline-2 focus-visible:outline-offset-2 active:scale-[1.03] disabled:cursor-not-allowed disabled:opacity-50"
            disabled={isDeleting}
            onClick={() => {
              if (!isEditing && !mealMutation.isPatching) {
                setEditSession((session) => session + 1);
              }
              setIsEditing((isOpen) => !isOpen);
            }}
            type="button"
          >
            {t("actions.edit", { ns: "common" })}
          </button>
          <button
            className="border-status-danger text-status-danger focus-visible:outline-status-danger rounded-dashboard-control hover:bg-status-danger active:bg-status-danger hover:text-text-inverse active:text-text-inverse cursor-pointer border px-3 py-2 text-xs font-bold transition hover:scale-[1.03] focus-visible:outline-2 focus-visible:outline-offset-2 active:scale-[1.03] disabled:cursor-not-allowed disabled:opacity-50"
            disabled={isDeleting || mealMutation.isPatching}
            onClick={() => onDelete(meal.id)}
            type="button"
          >
            {t("actions.delete", { ns: "common" })}
          </button>
        </div>
      </div>
      <div
        className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out motion-reduce:transition-none ${
          isEditing ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
        }`}
        id={editorId}
        inert={!isEditing}
      >
        <div className="min-h-0 overflow-hidden">
          <div
            className={`transition-transform duration-300 ease-out motion-reduce:transform-none motion-reduce:transition-none ${
              isEditing ? "translate-y-0" : "-translate-y-2"
            }`}
          >
            <MealEditForm
              isPatching={mealMutation.isPatching}
              key={editSession}
              mealId={meal.id}
              mealType={meal.meal_type}
              onClose={() => setIsEditing(false)}
              patchMeal={mealMutation.patchMeal}
              quantity={meal.quantity}
            />
          </div>
        </div>
      </div>
      {mealMutation.error && !mealMutation.isPatching && (
        <div className="mt-3">
          <ApiErrorMessage error={mealMutation.error} />
        </div>
      )}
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
            {formatNumber(Number(value), language)}{" "}
            <span translate="no">{name === "kcal" ? "kcal" : "g"}</span>
          </dd>
        </div>
      ))}
    </dl>
  );
}

function formatNumber(value: number, language: string): string {
  return new Intl.NumberFormat(language, { maximumFractionDigits: 1 }).format(value);
}
