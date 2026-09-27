import { useState } from "react";
import { useTranslation } from "react-i18next";

import { useCreateMeal } from "@/features/meals/hooks/useCreateMeal";
import { useMealTypeOptions } from "@/features/meals/hooks/useMealTypeOptions";
import { defaultMealType, type MealType } from "@/features/meals/model/mealTypes";
import { ApiErrorMessage } from "@/shared/components/ApiErrorMessage";
import { PaginationControls } from "@/shared/components/PaginationControls";
import { getLocalDateString } from "@/shared/lib/date/getLocalDateString";

import type { FoodApiResponse, FoodSortField, SortDirection } from "../api/foods.types";
import { useDeleteFood } from "../hooks/useDeleteFood";
import { useFoods } from "../hooks/useFoods";

type FoodListProps = {
  onEdit: (food: FoodApiResponse) => void;
};

export function FoodList({ onEdit }: FoodListProps) {
  const { t } = useTranslation("foods");
  const [page, setPage] = useState(1);
  const [sortBy, setSortBy] = useState<FoodSortField | undefined>();
  const [direction, setDirection] = useState<SortDirection>("desc");
  const { foods, pagination, error, isLoading } = useFoods({
    page,
    sort_by: sortBy,
    direction: sortBy ? direction : undefined,
  });
  const deleteMutation = useDeleteFood();

  function handleSortChange(value: string) {
    setPage(1);
    setSortBy(value === "" ? undefined : (value as FoodSortField));
  }

  return (
    <section
      aria-busy={isLoading}
      aria-labelledby="food-list-title"
      className="mt-layout-section border-border-subtle pt-layout-section border-t"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <h2 className="text-text-primary text-xl font-bold tracking-tight" id="food-list-title">
          {t("list.title")}
        </h2>
        <div className="flex flex-col gap-3 sm:flex-row">
          <label className="text-text-muted grid gap-2 text-xs font-bold sm:w-48">
            {t("list.sort_label")}
            <select
              className="h-control-icon rounded-dashboard-control border-border-subtle bg-surface-soft text-text-primary focus:border-accent focus-visible:outline-accent w-full cursor-pointer border px-3 text-sm transition outline-none focus-visible:outline-2 focus-visible:outline-offset-2"
              value={sortBy ?? ""}
              onChange={(event) => handleSortChange(event.target.value)}
            >
              <option value="">{t("list.sort_default")}</option>
              {foodSortFields.map((field) => (
                <option key={field} value={field}>
                  {t(`list.sort_${field}`)}
                </option>
              ))}
            </select>
          </label>
          <label className="text-text-muted grid gap-2 text-xs font-bold sm:w-40">
            {t("list.direction_label")}
            <select
              className="h-control-icon rounded-dashboard-control border-border-subtle bg-surface-soft text-text-primary focus:border-accent focus-visible:outline-accent w-full cursor-pointer border px-3 text-sm transition outline-none focus-visible:outline-2 focus-visible:outline-offset-2"
              value={direction}
              onChange={(event) => {
                setPage(1);
                setDirection(event.target.value as SortDirection);
              }}
            >
              <option value="asc">{t("list.direction_asc")}</option>
              <option value="desc">{t("list.direction_desc")}</option>
            </select>
          </label>
        </div>
      </div>

      <ApiErrorMessage error={error ?? deleteMutation.error} />

      {isLoading ? (
        <p className="text-text-muted mt-5 text-sm">{t("list.loading")}</p>
      ) : foods.length === 0 ? (
        <p className="text-text-muted mt-5 text-sm">{t("list.empty")}</p>
      ) : (
        <ul className="mt-5 grid gap-3">
          {foods.map((food) => (
            <li key={food.id}>
              <FoodCard
                food={food}
                isDeleting={deleteMutation.isDeleting}
                onDelete={() => void deleteMutation.deleteFood(food.id)}
                onEdit={() => onEdit(food)}
              />
            </li>
          ))}
        </ul>
      )}

      {pagination ? <PaginationControls {...pagination} onPageChange={setPage} /> : null}
    </section>
  );
}

type FoodCardProps = {
  food: FoodApiResponse;
  isDeleting: boolean;
  onDelete: () => void;
  onEdit: () => void;
};

function FoodCard({ food, isDeleting, onDelete, onEdit }: FoodCardProps) {
  const { i18n, t } = useTranslation(["foods", "common"]);
  const language = i18n.resolvedLanguage ?? i18n.language;
  const [isMealTrackerOpen, setIsMealTrackerOpen] = useState(false);
  const trackerId = `food-meal-tracker-${food.id}`;

  return (
    <article className="group rounded-dashboard-control border-border-raised bg-surface-raised border transition-transform hover:scale-[1.01]">
      <div className="relative">
        <button
          aria-controls={trackerId}
          aria-expanded={isMealTrackerOpen}
          className="focus-visible:outline-accent rounded-dashboard-control absolute inset-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2"
          onClick={() => setIsMealTrackerOpen((isOpen) => !isOpen)}
          type="button"
        >
          <span className="sr-only">{t("list.track_food", { name: food.name })}</span>
        </button>
        <div className="p-layout-card-dense pointer-events-none relative flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <h3 className="text-text-primary font-bold">{food.name}</h3>
            <FoodNutrition food={food} language={language} />
          </div>
          <div className="pointer-events-auto relative z-10 flex shrink-0 gap-2">
            <button
              className="border-border-subtle text-text-primary focus-visible:outline-accent rounded-dashboard-control hover:bg-surface-soft cursor-pointer border px-3 py-2 text-xs font-bold transition hover:scale-[1.03] focus-visible:outline-2 focus-visible:outline-offset-2"
              onClick={onEdit}
              type="button"
            >
              {t("actions.edit", { ns: "common" })}
            </button>
            <button
              className="border-status-danger text-status-danger focus-visible:outline-status-danger rounded-dashboard-control hover:bg-surface-soft cursor-pointer border px-3 py-2 text-xs font-bold transition hover:scale-[1.03] focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
              disabled={isDeleting}
              onClick={onDelete}
              type="button"
            >
              {t("actions.delete", { ns: "common" })}
            </button>
          </div>
        </div>
      </div>
      <div
        className={`grid overflow-hidden transition-[grid-template-rows,margin,opacity] duration-200 ease-out ${
          isMealTrackerOpen ? "mt-3 grid-rows-[1fr] opacity-100" : "mt-0 grid-rows-[0fr] opacity-0"
        }`}
        id={trackerId}
      >
        <div className="min-h-0">
          <FoodMealTracker foodId={food.id} />
        </div>
      </div>
    </article>
  );
}

function FoodNutrition({ food, language }: { food: FoodApiResponse; language: string }) {
  const { t } = useTranslation("foods");

  return (
    <dl className="text-text-muted mt-2 flex flex-wrap gap-x-3 gap-y-1 text-xs">
      {foodNutritionFields.map(({ field, unit }) => (
        <div className="flex items-baseline gap-1" key={field}>
          <dt>{t(`list.${field}`)}:</dt>
          <dd className="text-text-primary font-bold">
            {formatNumber(Number(food[field]), language)}{" "}
            <span translate="no">{unit}</span>
          </dd>
        </div>
      ))}
      <div>{t("list.per_100g")}</div>
    </dl>
  );
}

function FoodMealTracker({ foodId }: { foodId: number }) {
  const { t } = useTranslation("foods");
  const mealTypeOptions = useMealTypeOptions();
  const mutation = useCreateMeal();
  const [date, setDate] = useState(getLocalDateString());
  const [quantity, setQuantity] = useState("100");
  const [mealType, setMealType] = useState<MealType>(defaultMealType);
  const [isSaved, setIsSaved] = useState(false);

  async function handleSubmit(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSaved(false);
    await mutation.createMeal({
      food_id: foodId,
      quantity: Number(quantity),
      meal_date: date,
      meal_type: mealType,
    });
    setIsSaved(true);
  }

  return (
    <form
      className="border-border-subtle px-layout-card-dense pb-layout-card-dense grid gap-4 border-t pt-4"
      onSubmit={handleSubmit}
    >
      <p className="text-text-primary text-sm font-bold">{t("tracker.title")}</p>
      <div className="grid gap-4 sm:grid-cols-3">
        <label className="text-text-primary grid gap-2 text-sm font-bold">
          {t("tracker.date_label")}
          <input
            className="h-control-icon rounded-dashboard-control border-border-subtle bg-surface-card text-text-primary focus:border-accent focus-visible:outline-accent cursor-pointer border px-3 font-normal transition outline-none focus-visible:outline-2 focus-visible:outline-offset-2"
            required
            type="date"
            value={date}
            onChange={(event) => setDate(event.target.value)}
          />
        </label>
        <label className="text-text-primary grid gap-2 text-sm font-bold">
          {t("tracker.quantity_label")}
          <div className="h-control-icon rounded-dashboard-control border-border-subtle bg-surface-card focus-within:border-accent focus-within:outline-accent flex items-center border transition focus-within:outline-2 focus-within:outline-offset-2">
            <input
              className="text-text-primary min-w-0 flex-1 bg-transparent px-3 font-normal outline-none"
              inputMode="numeric"
              max="10000"
              min="1"
              required
              step="1"
              type="number"
              value={quantity}
              onChange={(event) => setQuantity(event.target.value)}
            />
            <span className="text-text-muted pr-3 font-bold" translate="no">
              g
            </span>
          </div>
        </label>
        <label className="text-text-primary grid gap-2 text-sm font-bold">
          {t("tracker.meal_type_label")}
          <select
            className="h-control-icon rounded-dashboard-control border-border-subtle bg-surface-card text-text-primary focus:border-accent focus-visible:outline-accent w-full cursor-pointer border px-3 font-normal transition outline-none focus-visible:outline-2 focus-visible:outline-offset-2"
            value={mealType}
            onChange={(event) => setMealType(event.target.value as MealType)}
          >
            {mealTypeOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>
      </div>
      <ApiErrorMessage error={mutation.error} />
      {isSaved ? (
        <p className="text-status-success text-sm font-bold" role="status">
          {t("tracker.saved")}
        </p>
      ) : null}
      <button
        className="h-control-icon rounded-dashboard-control bg-accent text-text-inverse focus-visible:outline-accent cursor-pointer px-5 text-sm font-bold transition hover:scale-[1.01] hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-50 sm:justify-self-start"
        disabled={mutation.isCreating || quantity === ""}
        type="submit"
      >
        {mutation.isCreating ? t("tracker.submitting") : t("tracker.submit")}
      </button>
    </form>
  );
}

const foodSortFields = ["kcal", "protein", "carbs", "fat"] as const;
const foodNutritionFields = [
  { field: "kcal", unit: "kcal" },
  { field: "protein", unit: "g" },
  { field: "carbs", unit: "g" },
  { field: "fat", unit: "g" },
] as const;

function formatNumber(value: number, language: string): string {
  return new Intl.NumberFormat(language, { maximumFractionDigits: 1 }).format(value);
}
