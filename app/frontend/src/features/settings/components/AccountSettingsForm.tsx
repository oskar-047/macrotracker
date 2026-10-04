import { useId, useState } from "react";
import { useTranslation } from "react-i18next";

import type { CurrentUserApiResponse } from "@/features/auth/api/auth.types";

import type { CurrentUserUpdateApiRequest } from "../api/settings.types";
import { EnergyCalculator } from "./EnergyCalculator";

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
  const { t, i18n } = useTranslation("settings");
  const [name, setName] = useState(currentUser.name);
  const [kcalObjective, setKcalObjective] = useState(Number(currentUser.kcal_objective));
  const [proteinObjective, setProteinObjective] = useState(Number(currentUser.protein_objective));
  const [carbsObjective, setCarbsObjective] = useState(Number(currentUser.carbs_objective));
  const [fatObjective, setFatObjective] = useState(Number(currentUser.fat_objective));
  const [isCalculatorOpen, setIsCalculatorOpen] = useState(false);
  const [showMacroWarning, setShowMacroWarning] = useState(false);
  const calculatorId = useId();
  // Compare in tenths of a kcal to preserve the exact 4% boundary for decimal inputs.
  const macroKcalTenths =
    Math.round(proteinObjective * 10) * 4 +
    Math.round(carbsObjective * 10) * 4 +
    Math.round(fatObjective * 10) * 9;
  const goalKcalTenths = Math.round(kcalObjective * 10);
  const hasMacroDifference = Math.abs(macroKcalTenths - goalKcalTenths) * 100 > goalKcalTenths * 4;

  async function handleSubmit(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSubmitting) return;
    const submitter = event.nativeEvent.submitter;
    if (
      hasMacroDifference &&
      !(submitter instanceof HTMLButtonElement && submitter.value === "save-anyway")
    ) {
      setShowMacroWarning(true);
      return;
    }
    setShowMacroWarning(false);
    await onSubmit({
      name,
      kcal_objective: kcalObjective,
      protein_objective: proteinObjective,
      carbs_objective: carbsObjective,
      fat_objective: fatObjective,
    });
  }

  return (
    <>
      <form
        className="gap-layout-section grid"
        onChange={() => setShowMacroWarning(false)}
        onSubmit={handleSubmit}
      >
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
        <p className="text-text-muted text-sm">
          {t("profile.form.macro_total", {
            kcal: new Intl.NumberFormat(i18n.resolvedLanguage ?? i18n.language).format(
              macroKcalTenths / 10,
            ),
          })}
        </p>
        <div className="flex flex-wrap gap-3">
          <button
            className="h-control-icon rounded-dashboard-control bg-accent text-text-inverse focus-visible:outline-accent cursor-pointer px-5 text-sm font-bold transition hover:scale-[1.01] hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 active:scale-[1.01] active:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
            disabled={isSubmitting}
            type="submit"
          >
            {isSubmitting ? t("profile.form.submitting") : t("profile.form.submit")}
          </button>
          <button
            aria-controls={calculatorId}
            aria-expanded={isCalculatorOpen}
            className="h-control-icon rounded-dashboard-control border-border-subtle bg-surface-card text-text-primary hover:bg-surface-soft active:bg-surface-soft focus-visible:outline-accent cursor-pointer border px-5 text-sm font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
            disabled={isSubmitting}
            onClick={() => setIsCalculatorOpen((isOpen) => !isOpen)}
            type="button"
          >
            {t("calculator.open")}
          </button>
        </div>
        {showMacroWarning && (
          <div className="rounded-dashboard-panel border-border-subtle bg-surface-card p-layout-card-compact border">
            <p className="text-text-primary text-sm" role="alert">
              {t("profile.form.macro_warning")}
            </p>
            <div className="mt-4 flex flex-wrap gap-3">
              <button
                className="rounded-dashboard-control border-border-subtle text-text-primary hover:bg-surface-soft active:bg-surface-soft focus-visible:outline-accent cursor-pointer border px-4 py-2 text-sm font-bold transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2"
                onClick={() => setShowMacroWarning(false)}
                type="button"
              >
                {t("profile.form.review")}
              </button>
              <button
                className="rounded-dashboard-control bg-accent text-text-inverse focus-visible:outline-accent cursor-pointer px-4 py-2 text-sm font-bold transition-opacity duration-150 hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 active:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
                disabled={isSubmitting}
                type="submit"
                value="save-anyway"
              >
                {t("profile.form.save_anyway")}
              </button>
            </div>
          </div>
        )}
      </form>
      {isCalculatorOpen && (
        <EnergyCalculator
          id={calculatorId}
          onEstimate={(kcal) => {
            setKcalObjective(kcal);
            setShowMacroWarning(false);
          }}
        />
      )}
    </>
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
          min="0.1"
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
