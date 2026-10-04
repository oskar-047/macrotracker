import { useId, useState } from "react";
import { useTranslation } from "react-i18next";

type EnergyCalculatorProps = {
  id: string;
  onEstimate: (kcal: number) => void;
};

const activityLevels = [
  { key: "sedentary", factor: 1.2 },
  { key: "light", factor: 1.375 },
  { key: "moderate", factor: 1.55 },
  { key: "high", factor: 1.725 },
  { key: "very_high", factor: 1.9 },
];

export function EnergyCalculator({ id, onEstimate }: EnergyCalculatorProps) {
  const { t, i18n } = useTranslation("settings");
  const titleId = useId();
  const [estimate, setEstimate] = useState<number | null>(null);
  const inputClassName =
    "h-control-icon rounded-dashboard-control border-border-subtle bg-surface-card text-text-primary focus:border-accent focus-visible:outline-accent w-full min-w-0 border px-3 font-normal outline-none focus-visible:outline-2 focus-visible:outline-offset-2";

  function handleCalculate(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const age = Number(data.get("age"));
    const height = Number(data.get("height"));
    const weight = Number(data.get("weight"));
    const activity = activityLevels.find((level) => level.key === data.get("activity"));
    if (!activity) return;

    // Mifflin–St Jeor resting energy expenditure, adjusted for daily activity.
    // https://pubmed.ncbi.nlm.nih.gov/2305711/
    // https://aihd.ku.edu/exercise/calorie_needs.html
    const restingKcal =
      10 * weight + 6.25 * height - 5 * age + (data.get("sex") === "male" ? 5 : -161);
    const kcal = Math.round(restingKcal * activity.factor);
    setEstimate(kcal);
    onEstimate(kcal);
  }

  return (
    <section
      aria-labelledby={titleId}
      className="rounded-dashboard-panel border-border-subtle bg-surface-soft p-layout-card-compact mt-5 border"
      id={id}
    >
      <h3 className="text-text-primary text-lg font-bold" id={titleId}>
        {t("calculator.title")}
      </h3>
      <p className="text-text-muted mt-2 text-sm">{t("calculator.description")}</p>
      <form
        className="mt-4 grid gap-4"
        onChange={() => setEstimate(null)}
        onSubmit={handleCalculate}
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="text-text-primary grid gap-2 text-sm font-bold">
            {t("calculator.age")}
            <input
              className={inputClassName}
              max={120}
              min={18}
              name="age"
              required
              step={1}
              type="number"
            />
          </label>
          <label className="text-text-primary grid gap-2 text-sm font-bold">
            {t("calculator.height")}
            <input
              className={inputClassName}
              inputMode="decimal"
              max={300}
              min={100}
              name="height"
              required
              step="1"
              type="number"
            />
          </label>
          <label className="text-text-primary grid gap-2 text-sm font-bold">
            {t("calculator.weight")}
            <input
              className={inputClassName}
              inputMode="decimal"
              max={500}
              min={30}
              name="weight"
              required
              step="0.1"
              type="number"
            />
          </label>
          <label className="text-text-primary grid gap-2 text-sm font-bold">
            {t("calculator.sex")}
            <select className={inputClassName} defaultValue="" name="sex" required>
              <option disabled value="">
                {t("calculator.select")}
              </option>
              <option value="female">{t("calculator.female")}</option>
              <option value="male">{t("calculator.male")}</option>
            </select>
          </label>
          <label className="text-text-primary grid gap-2 text-sm font-bold sm:col-span-2">
            {t("calculator.activity")}
            <select className={inputClassName} defaultValue="" name="activity" required>
              <option disabled value="">
                {t("calculator.select")}
              </option>
              {activityLevels.map((level) => (
                <option key={level.key} value={level.key}>
                  {t(`calculator.activity.${level.key}`)}
                </option>
              ))}
            </select>
          </label>
        </div>
        <button
          className="h-control-icon rounded-dashboard-control bg-accent text-text-inverse focus-visible:outline-accent cursor-pointer px-5 text-sm font-bold transition-opacity duration-150 hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 active:opacity-90 sm:justify-self-start"
          type="submit"
        >
          {t("calculator.calculate")}
        </button>
        {estimate !== null && (
          <p className="text-text-primary text-sm" role="status">
            {t("calculator.result", {
              kcal: new Intl.NumberFormat(i18n.resolvedLanguage ?? i18n.language).format(estimate),
            })}
          </p>
        )}
      </form>
    </section>
  );
}
