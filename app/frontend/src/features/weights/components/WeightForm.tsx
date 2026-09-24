import { useState } from "react";
import { useTranslation } from "react-i18next";

import type { WeightUpsertApiRequest } from "../api/weights.types";

type WeightFormProps = {
  initialDate: string;
  isSubmitting: boolean;
  onSubmit: (data: WeightUpsertApiRequest) => Promise<void>;
};

export function WeightForm({ initialDate, isSubmitting, onSubmit }: WeightFormProps) {
  const { t } = useTranslation("weights");
  const [date, setDate] = useState(initialDate);
  const [weight, setWeight] = useState("");

  async function handleSubmit(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    await onSubmit({ date, weight: Number(weight) });
  }

  return (
    <form className="grid gap-layout-section" onSubmit={handleSubmit}>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="grid gap-2 text-sm font-bold text-text-primary">
          {t("form.date_label")}
          <input
            className="h-control-icon cursor-pointer rounded-dashboard-control border border-border-subtle bg-surface-card px-3 font-normal text-text-primary outline-none transition focus:border-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            required
            type="date"
            value={date}
            onChange={(event) => setDate(event.target.value)}
          />
        </label>
        <label className="grid gap-2 text-sm font-bold text-text-primary">
          {t("form.weight_label")}
          <div className="flex h-control-icon items-center rounded-dashboard-control border border-border-subtle bg-surface-card transition focus-within:border-accent focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-accent">
            <input
              className="min-w-0 flex-1 bg-transparent px-3 font-normal text-text-primary outline-none"
              inputMode="decimal"
              max="999.999"
              min="0.001"
              placeholder={t("form.weight_placeholder")}
              required
              step="0.001"
              type="number"
              value={weight}
              onChange={(event) => setWeight(event.target.value)}
            />
            <span className="pr-3 font-bold text-text-muted">{t("form.weight_unit")}</span>
          </div>
        </label>
      </div>
      <button
        className="h-control-icon cursor-pointer rounded-dashboard-control bg-accent px-5 text-sm font-bold text-text-inverse transition hover:scale-[1.01] hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-50"
        disabled={isSubmitting || weight === ""}
        type="submit"
      >
        {isSubmitting ? t("form.submitting") : t("form.submit")}
      </button>
    </form>
  );
}
