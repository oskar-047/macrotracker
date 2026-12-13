import { useState } from "react";
import { useTranslation } from "react-i18next";

import type { MealApiResponse, MealUpdateMutation } from "../api/meals.types";
import type { MealType } from "../model/mealTypes";
import { MealTypeSelect } from "./MealTypeSelect";

type MealEditFormProps = {
  mealId: number;
  quantity: number;
  mealType: MealType;
  onClose: () => void;
  patchMeal: (data: MealUpdateMutation) => Promise<MealApiResponse>;
  isPatching: boolean;
};

export function MealEditForm({
  mealId,
  quantity,
  mealType,
  onClose,
  patchMeal,
  isPatching,
}: MealEditFormProps) {
  const { t } = useTranslation("meals");
  const [amount, setAmount] = useState(String(quantity));
  const [selectedMealType, setSelectedMealType] = useState<MealType>(mealType);
  const numericAmount = Number(amount);
  const isValid = Number.isInteger(numericAmount) && numericAmount >= 1 && numericAmount <= 10000;

  async function handleSubmit(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!isValid || isPatching) {
      return;
    }

    try {
      await patchMeal({
        mealId,
        data: { quantity: numericAmount, meal_type: selectedMealType },
      });
      onClose();
    } catch {
      // The parent displays the mutation error; keep the entered values for retry.
    }
  }

  return (
    <form
      aria-busy={isPatching}
      className="border-border-subtle mt-4 grid gap-3 border-t pt-4"
      onSubmit={handleSubmit}
    >
      <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] items-end gap-2 max-md:grid-cols-[5rem_minmax(0,1fr)_auto]">
        <label className="text-text-primary text-meal-field grid min-w-0 gap-2 font-bold">
          {t("edit.quantity_label")}
          <div className="rounded-dashboard-control border-border-subtle bg-surface-card focus-within:border-accent focus-within:outline-accent flex h-8.75 items-center border transition focus-within:outline-2 focus-within:outline-offset-2">
            <input
              className="text-text-primary min-w-0 flex-1 bg-transparent px-3 font-normal outline-none disabled:opacity-50 max-md:w-0 max-md:[appearance:textfield] max-md:px-2 max-md:[&::-webkit-inner-spin-button]:appearance-none max-md:[&::-webkit-outer-spin-button]:appearance-none"
              disabled={isPatching}
              inputMode="numeric"
              max="10000"
              min="1"
              onChange={(event) => {
                const value = event.target.value;
                if (window.matchMedia("(width < 48rem)").matches && value.length > 4) {
                  return;
                }
                setAmount(value);
              }}
              required
              step="1"
              type="number"
              value={amount}
            />
            <span className="text-text-muted pr-3 font-bold max-md:pr-2" translate="no">
              g
            </span>
          </div>
        </label>
        <label className="text-text-primary text-meal-field grid min-w-0 gap-2 font-bold">
          {t("edit.meal_type_label")}
          <MealTypeSelect
            className="h-8.75"
            disabled={isPatching}
            onChange={setSelectedMealType}
            value={selectedMealType}
          />
        </label>
        <button
          className="rounded-dashboard-control bg-accent text-text-inverse text-meal-detail focus-visible:outline-accent h-8.75 cursor-pointer px-3 font-bold transition hover:scale-[1.01] hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 active:scale-[1.01] active:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
          disabled={isPatching || !isValid}
          type="submit"
        >
          {isPatching ? t("edit.saving") : t("actions.save", { ns: "common" })}
        </button>
      </div>
    </form>
  );
}
