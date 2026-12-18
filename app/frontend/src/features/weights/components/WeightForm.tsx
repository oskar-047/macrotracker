import { useState } from "react";
import { useTranslation } from "react-i18next";

import type { WeightUpsertApiRequest } from "../api/weights.types";

type WeightFormProps = {
  date: string;
  initialWeight?: string;
  isSubmitting: boolean;
  onSubmit: (data: WeightUpsertApiRequest) => Promise<void>;
  onDateChange: (date: string) => void;
};

export function WeightForm({
  date,
  initialWeight,
  isSubmitting,
  onSubmit,
  onDateChange,
}: WeightFormProps) {
  const { t } = useTranslation("weights");
  const [editedWeight, setEditedWeight] = useState<string | null>(null);
  const weight = editedWeight ?? initialWeight ?? "";

  async function handleSubmit(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    await onSubmit({ date, weight: Number(weight) });
  }

  return (
    <form
      className="gap-layout-section grid min-[620px]:grid-cols-[minmax(0,1fr)_auto] min-[620px]:items-end min-[620px]:gap-4"
      onSubmit={handleSubmit}
    >
      <div className="grid gap-4 min-[550px]:grid-cols-2">
        <label className="text-text-primary grid gap-2 text-sm font-bold">
          {t("form.date_label")}
          <input
            className="h-control-icon rounded-dashboard-control border-border-subtle bg-surface-soft text-text-primary focus:border-accent focus-visible:outline-accent cursor-pointer border px-3 font-normal transition outline-none focus-visible:outline-2 focus-visible:outline-offset-2"
            required
            type="date"
            value={date}
            onChange={(event) => onDateChange(event.target.value)}
          />
        </label>
        <label className="text-text-primary grid gap-2 text-sm font-bold">
          {t("form.weight_label")}
          <div className="h-control-icon rounded-dashboard-control border-border-subtle bg-surface-soft focus-within:border-accent focus-within:outline-accent flex items-center border transition focus-within:outline-2 focus-within:outline-offset-2">
            <input
              className="text-text-primary min-w-0 flex-1 bg-transparent px-3 font-normal outline-none"
              inputMode="decimal"
              max="999.999"
              min="0.001"
              placeholder={t("form.weight_placeholder")}
              required
              step="0.001"
              type="number"
              value={weight}
              onChange={(event) => setEditedWeight(event.target.value)}
            />
            <span className="text-text-muted pr-3 font-bold" translate="no">
              kg
            </span>
          </div>
        </label>
      </div>
      <button
        className="h-control-icon rounded-dashboard-control bg-accent text-text-inverse focus-visible:outline-accent cursor-pointer px-5 text-sm font-bold transition hover:scale-[1.01] hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 active:scale-[1.01] active:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
        disabled={isSubmitting || weight === ""}
        type="submit"
      >
        {isSubmitting ? t("form.submitting") : t("form.submit")}
      </button>
    </form>
  );
}
