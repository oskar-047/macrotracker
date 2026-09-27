import { useState } from "react";
import { useTranslation } from "react-i18next";

import type { CurrentUserApiResponse } from "@/features/auth/api/auth.types";

import type { CurrentUserUpdateApiRequest } from "../api/settings.types";

type AccountSettingsFormProps = {
  currentUser: CurrentUserApiResponse;
  isSubmitting: boolean;
  onSubmit: (data: CurrentUserUpdateApiRequest) => Promise<void>;
};

export function AccountSettingsForm({
  currentUser,
  isSubmitting,
  onSubmit,
}: AccountSettingsFormProps) {
  const { t } = useTranslation("settings");
  const [name, setName] = useState(currentUser.name);
  const [kcalObjective, setKcalObjective] = useState(Number(currentUser.kcal_objective));
  const [proteinObjective, setProteinObjective] = useState(Number(currentUser.protein_objective));
  const [carbsObjective, setCarbsObjective] = useState(Number(currentUser.carbs_objective));
  const [fatObjective, setFatObjective] = useState(Number(currentUser.fat_objective));

  async function handleSubmit(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    await onSubmit({
      name,
      kcal_objective: kcalObjective,
      protein_objective: proteinObjective,
      carbs_objective: carbsObjective,
      fat_objective: fatObjective,
    });
  }

  return (
    <form className="gap-layout-section grid" onSubmit={handleSubmit}>
      <label className="text-text-primary grid gap-2 text-sm font-bold">
        {t("profile.form.name_label")}
        <input
          className="h-control-icon rounded-dashboard-control border-border-subtle bg-surface-card text-text-primary focus:border-accent focus-visible:outline-accent border px-3 font-normal transition outline-none focus-visible:outline-2 focus-visible:outline-offset-2"
          required
          value={name}
          onChange={(event) => setName(event.target.value)}
        />
      </label>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <ObjectiveInput
          label={t("profile.form.kcal_label")}
          max={99999}
          unit="kcal"
          value={kcalObjective}
          onChange={setKcalObjective}
        />
        <ObjectiveInput
          label={t("profile.form.protein_label")}
          max={5000}
          value={proteinObjective}
          onChange={setProteinObjective}
        />
        <ObjectiveInput
          label={t("profile.form.carbs_label")}
          max={5000}
          value={carbsObjective}
          onChange={setCarbsObjective}
        />
        <ObjectiveInput
          label={t("profile.form.fat_label")}
          max={5000}
          value={fatObjective}
          onChange={setFatObjective}
        />
      </div>
      <button
        className="h-control-icon rounded-dashboard-control bg-accent text-text-inverse focus-visible:outline-accent cursor-pointer px-5 text-sm font-bold transition hover:scale-[1.01] hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-50 sm:justify-self-start"
        disabled={isSubmitting}
        type="submit"
      >
        {isSubmitting ? t("profile.form.submitting") : t("profile.form.submit")}
      </button>
    </form>
  );
}

type ObjectiveInputProps = {
  label: string;
  max: number;
  onChange: (value: number) => void;
  unit?: string;
  value: number;
};

function ObjectiveInput({ label, max, onChange, unit = "g", value }: ObjectiveInputProps) {
  return (
    <label className="text-text-primary grid gap-2 text-sm font-bold">
      {label}
      <div className="h-control-icon rounded-dashboard-control border-border-subtle bg-surface-card focus-within:border-accent focus-within:outline-accent flex items-center border transition focus-within:outline-2 focus-within:outline-offset-2">
        <input
          className="text-text-primary min-w-0 flex-1 bg-transparent px-3 font-normal outline-none"
          inputMode="decimal"
          max={max}
          min="0"
          required
          step="0.1"
          type="number"
          value={value}
          onChange={(event) => onChange(Number(event.target.value))}
        />
        <span className="text-text-muted pr-3 font-bold" translate="no">
          {unit}
        </span>
      </div>
    </label>
  );
}
