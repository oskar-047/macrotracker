import { useTranslation } from "react-i18next";

type FoodSearchBarProps = {
  value: string;
  onChange: (value: string) => void;
};

export function FoodSearchBar({ value, onChange }: FoodSearchBarProps) {
  const { t } = useTranslation("foods");

  return (
    <label className="text-text-muted grid gap-2 text-xs font-bold">
      {t("list.search_label")}
      <input
        className="h-control-icon rounded-dashboard-control border-border-subtle bg-surface-soft text-text-primary focus:border-accent focus-visible:outline-accent w-full border px-3 text-sm font-normal transition outline-none focus-visible:outline-2 focus-visible:outline-offset-2"
        onChange={(event) => onChange(event.target.value)}
        placeholder={t("list.search_placeholder")}
        type="search"
        value={value}
      />
    </label>
  );
}
