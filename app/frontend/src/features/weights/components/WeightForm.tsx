import { useState } from "react";

import type { WeightUpsertApiRequest } from "../api/weights.types";

type WeightFormProps = {
  initialDate: string;
  isSubmitting: boolean;
  onSubmit: (data: WeightUpsertApiRequest) => Promise<void>;
};

export function WeightForm({ initialDate, isSubmitting, onSubmit }: WeightFormProps) {
  const [date, setDate] = useState(initialDate);
  const [weight, setWeight] = useState(70);

  async function handleSubmit(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    await onSubmit({ date, weight });
  }

  return (
    <form className="grid max-w-md gap-4" onSubmit={handleSubmit}>
      <label>
        Date
        <input
          required
          type="date"
          value={date}
          onChange={(event) => setDate(event.target.value)}
        />
      </label>
      <label>
        Weight (kg)
        <input
          max="999.999"
          min="0.001"
          required
          step="0.001"
          type="number"
          value={weight}
          onChange={(event) => setWeight(Number(event.target.value))}
        />
      </label>
      <button disabled={isSubmitting} type="submit">
        {isSubmitting ? "Saving..." : "Save weight"}
      </button>
    </form>
  );
}
