import { useTranslation } from "react-i18next";

type FoodSearchBarProps = {
  value: string;
  onChange: (value: string) => void;
};

export function FoodSearchBar({ value, onChange }: FoodSearchBarProps) {
  const { t } = useTranslation("foods");

  return (
    <label className="block min-w-0">
      <span className="sr-only">{t("list.search_label")}</span>
      <input
        className="rounded-dashboard-control border-border-subtle bg-surface-soft text-text-primary text-meal-field focus:border-accent focus-visible:outline-accent h-8.75 w-full min-w-0 border px-3 font-normal transition outline-none focus-visible:outline-2 focus-visible:outline-offset-2"
        onChange={(event) => onChange(event.target.value)}
        placeholder={t("list.search_placeholder")}
        type="search"
        value={value}
      />
    </label>
  );
}
