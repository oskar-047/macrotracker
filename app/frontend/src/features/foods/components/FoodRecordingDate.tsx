import { useTranslation } from "react-i18next";

type FoodRecordingDateProps = {
  value: string;
  onChange: (value: string) => void;
};

export function FoodRecordingDate({ value, onChange }: FoodRecordingDateProps) {
  const { t } = useTranslation("foods");

  return (
    <label className="text-text-muted text-meal-field flex min-w-0 items-center gap-2 font-bold">
      <span>{t("tracker.default_date_label")}</span>
      <input
        className="rounded-dashboard-control border-border-subtle bg-surface-soft text-text-primary focus:border-accent focus-visible:outline-accent h-8.75 min-w-0 flex-1 cursor-pointer border px-3 font-normal transition outline-none focus-visible:outline-2 focus-visible:outline-offset-2 md:w-40 md:flex-none"
        type="date"
        title={t("tracker.default_date_tooltip")}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
    </label>
  );
}
