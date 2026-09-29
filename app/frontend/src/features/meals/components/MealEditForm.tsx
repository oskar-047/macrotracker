import { useState } from "react";
import { useTranslation } from "react-i18next";

import { ApiErrorMessage } from "@/shared/components/ApiErrorMessage";

import { usePatchMeal } from "../hooks/usePatchMeal";
import type { MealType } from "../model/mealTypes";
import { MealTypeSelect } from "./MealTypeSelect";

type MealEditFormProps = {
  mealId: number;
  quantity: number;
  mealType: MealType;
  onClose: () => void;
  onSavingChange?: (isSaving: boolean) => void;
};

export function MealEditForm({
  mealId,
  quantity,
  mealType,
  onClose,
  onSavingChange,
}: MealEditFormProps) {
  const { t } = useTranslation("meals");
  const mutation = usePatchMeal();
  const [amount, setAmount] = useState(String(quantity));
  const [selectedMealType, setSelectedMealType] = useState<MealType>(mealType);
  const numericAmount = Number(amount);
  const isValid = Number.isInteger(numericAmount) && numericAmount >= 1 && numericAmount <= 10000;

  async function handleSubmit(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!isValid || mutation.isPatching) {
      return;
    }

    onSavingChange?.(true);
    try {
      await mutation.patchMeal({
        mealId,
        data: { quantity: numericAmount, meal_type: selectedMealType },
      });
      onClose();
    } catch {
      // The mutation error is displayed below; keep the entered values for retry.
    } finally {
      onSavingChange?.(false);
    }
  }

  return (
    <form
      aria-busy={mutation.isPatching}
      className="border-border-subtle mt-4 grid gap-3 border-t pt-4"
      onSubmit={handleSubmit}
    >
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="text-text-primary grid min-w-0 gap-2 text-sm font-bold">
          {t("edit.quantity_label")}
          <div className="h-control-icon rounded-dashboard-control border-border-subtle bg-surface-card focus-within:border-accent focus-within:outline-accent flex items-center border transition focus-within:outline-2 focus-within:outline-offset-2">
            <input
              className="text-text-primary min-w-0 flex-1 bg-transparent px-3 font-normal outline-none disabled:opacity-50"
              disabled={mutation.isPatching}
              inputMode="numeric"
              max="10000"
              min="1"
              onChange={(event) => setAmount(event.target.value)}
              required
              step="1"
              type="number"
              value={amount}
            />
            <span className="text-text-muted pr-3 font-bold" translate="no">
              g
            </span>
          </div>
        </label>
        <label className="text-text-primary grid min-w-0 gap-2 text-sm font-bold">
          {t("edit.meal_type_label")}
          <MealTypeSelect
            disabled={mutation.isPatching}
            onChange={setSelectedMealType}
            value={selectedMealType}
          />
        </label>
      </div>
      <div className="flex gap-2">
        <button
          className="h-control-icon rounded-dashboard-control bg-accent text-text-inverse focus-visible:outline-accent cursor-pointer px-5 text-sm font-bold transition hover:scale-[1.01] hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
          disabled={mutation.isPatching || !isValid}
          type="submit"
        >
          {mutation.isPatching ? t("edit.saving") : t("actions.save", { ns: "common" })}
        </button>
        <button
          className="h-control-icon rounded-dashboard-control border-border-subtle text-text-primary focus-visible:outline-accent hover:bg-surface-soft cursor-pointer border px-5 text-sm font-bold transition focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
          disabled={mutation.isPatching}
          onClick={onClose}
          type="button"
        >
          {t("actions.cancel", { ns: "common" })}
        </button>
      </div>
      <ApiErrorMessage error={mutation.error} />
    </form>
  );
}
