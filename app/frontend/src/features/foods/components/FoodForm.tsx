import { useState } from "react";

import type { FoodCreateApiRequest } from "../api/foods.types";

type FoodFormProps = {
  initialValues?: FoodCreateApiRequest;
  isSubmitting: boolean;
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

export function FoodForm({
  initialValues = EMPTY_FOOD,
  isSubmitting,
  submitLabel,
  onSubmit,
}: FoodFormProps) {
  const [values, setValues] = useState<FoodCreateApiRequest>(initialValues);

  function setNumber(name: keyof Omit<FoodCreateApiRequest, "name">, value: string) {
    setValues((current) => ({ ...current, [name]: Number(value) }));
  }

  async function handleSubmit(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    await onSubmit(values);
  }

  return (
    <form className="grid max-w-md gap-4" onSubmit={handleSubmit}>
      <label>
        Name
        <input
          required
          value={values.name}
          onChange={(event) => setValues((current) => ({ ...current, name: event.target.value }))}
        />
      </label>
      {(["kcal", "protein", "carbs", "fat"] as const).map((field) => (
        <label key={field}>
          {field}
          <input
            min="0"
            required
            step="0.01"
            type="number"
            value={values[field]}
            onChange={(event) => setNumber(field, event.target.value)}
          />
        </label>
      ))}
      <button disabled={isSubmitting} type="submit">
        {isSubmitting ? "Saving..." : submitLabel}
      </button>
    </form>
  );
}
