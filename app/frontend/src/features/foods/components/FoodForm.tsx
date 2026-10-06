import { useState } from "react";
import { useTranslation } from "react-i18next";

import type { FoodCreateApiRequest } from "../api/foods.types";

type FoodFormProps = {
  hideNutrition?: boolean;
  initialValues?: FoodCreateApiRequest;
  isSubmitting: boolean;
  resetOnSuccess?: boolean;
  submitLabel: string;
  submittingLabel: string;
  onSubmit: (data: FoodCreateApiRequest) => Promise<void>;
};

const EMPTY_FOOD: FoodCreateApiRequest = {
  name: "",
  kcal: 0,
  protein: 0,
  carbs: 0,
  fat: 0,
};

type FoodFormValues = {
  [Field in keyof FoodCreateApiRequest]: string;
};

export function FoodForm({
  hideNutrition = false,
  initialValues = EMPTY_FOOD,
  isSubmitting,
  resetOnSuccess = false,
  submitLabel,
  submittingLabel,
  onSubmit,
}: FoodFormProps) {
  const { t } = useTranslation("foods");
  const [values, setValues] = useState<FoodFormValues>(() => toFormValues(initialValues));

  async function handleSubmit(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    await onSubmit({
      name: values.name,
      kcal: Number(values.kcal),
      protein: Number(values.protein),
      carbs: Number(values.carbs),
      fat: Number(values.fat),
    });

    if (resetOnSuccess) {
      setValues(toFormValues(EMPTY_FOOD));
    }
  }

  return (
    <form className="gap-layout-section grid" onSubmit={handleSubmit}>
      <label className="text-text-primary grid gap-2 text-sm font-bold">
        {t("form.name_label")}
        <input
          className="h-control-icon rounded-dashboard-control border-border-subtle bg-surface-card text-text-primary focus:border-accent focus-visible:outline-accent border px-3 font-normal transition outline-none focus-visible:outline-2 focus-visible:outline-offset-2"
          placeholder={t("form.name_placeholder")}
          required
          value={values.name}
          onChange={(event) => setValues((current) => ({ ...current, name: event.target.value }))}
        />
      </label>
      <div className={hideNutrition ? "hidden" : "grid gap-4 sm:grid-cols-2"}>
        {nutritionFields.map(({ field, max, unit }) => (
          <label className="text-text-primary grid gap-2 text-sm font-bold" key={field}>
            {t(`form.${field}_label`)}
            <div className="h-control-icon rounded-dashboard-control border-border-subtle bg-surface-card focus-within:border-accent focus-within:outline-accent flex items-center border transition focus-within:outline-2 focus-within:outline-offset-2">
              <input
                className="text-text-primary min-w-0 flex-1 bg-transparent px-3 font-normal outline-none"
                disabled={hideNutrition}
                inputMode="decimal"
                max={max}
                min="0"
                required
                step="0.01"
                type="number"
                value={values[field]}
                onChange={(event) =>
                  setValues((current) => ({ ...current, [field]: event.target.value }))
                }
              />
              <span className="text-text-muted pr-3 font-bold" translate="no">
                {unit}
              </span>
            </div>
          </label>
        ))}
      </div>
      <button
        className="h-control-icon rounded-dashboard-control bg-accent text-text-inverse focus-visible:outline-accent cursor-pointer px-5 text-sm font-bold transition hover:scale-[1.01] hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 active:scale-[1.01] active:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
        disabled={isSubmitting}
        type="submit"
      >
        {isSubmitting ? submittingLabel : submitLabel}
      </button>
    </form>
  );
}

const nutritionFields = [
  { field: "kcal", max: 900, unit: "kcal" },
  { field: "protein", max: 100, unit: "g" },
  { field: "carbs", max: 100, unit: "g" },
  { field: "fat", max: 100, unit: "g" },
] as const;

function toFormValues(food: FoodCreateApiRequest): FoodFormValues {
  return {
    name: food.name,
    kcal: String(food.kcal),
    protein: String(food.protein),
    carbs: String(food.carbs),
    fat: String(food.fat),
  };
}
