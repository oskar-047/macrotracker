import { useState } from "react";
import { useTranslation } from "react-i18next";

import type { FoodCreateApiRequest } from "../api/foods.types";

type FoodFormProps = {
  initialValues?: FoodCreateApiRequest;
  isSubmitting: boolean;
  resetOnSuccess?: boolean;
  submitLabel: string;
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
  initialValues = EMPTY_FOOD,
  isSubmitting,
  resetOnSuccess = false,
  submitLabel,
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
    <form className="grid gap-layout-section" onSubmit={handleSubmit}>
      <label className="grid gap-2 text-sm font-bold text-text-primary">
        {t("form.name_label")}
        <input
          className="h-control-icon rounded-dashboard-control border border-border-subtle bg-surface-card px-3 font-normal text-text-primary outline-none transition focus:border-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          placeholder={t("form.name_placeholder")}
          required
          value={values.name}
          onChange={(event) => setValues((current) => ({ ...current, name: event.target.value }))}
        />
      </label>
      <div className="grid gap-4 sm:grid-cols-2">
        {nutritionFields.map(({ field, max, unit }) => (
          <label className="grid gap-2 text-sm font-bold text-text-primary" key={field}>
            {t(`form.${field}_label`)}
            <div className="flex h-control-icon items-center rounded-dashboard-control border border-border-subtle bg-surface-card transition focus-within:border-accent focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-accent">
              <input
                className="min-w-0 flex-1 bg-transparent px-3 font-normal text-text-primary outline-none"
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
              <span className="pr-3 font-bold text-text-muted">{unit}</span>
            </div>
          </label>
        ))}
      </div>
      <button
        className="h-control-icon cursor-pointer rounded-dashboard-control bg-accent px-5 text-sm font-bold text-text-inverse transition hover:scale-[1.01] hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-50"
        disabled={isSubmitting}
        type="submit"
      >
        {isSubmitting ? t("form.submitting") : submitLabel}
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
