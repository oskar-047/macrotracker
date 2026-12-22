import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";

import {
  MAX_CUSTOM_DAYS,
  MIN_CUSTOM_DAYS,
  STATS_RANGES,
  type StatsRangeSelection,
} from "@/shared/hooks/useStatsRange";

type StatsHeaderProps = {
  children: ReactNode;
  selection: StatsRangeSelection;
  customDays: number | "";
  onSelectionChange: (selection: StatsRangeSelection) => void;
  onCustomDaysChange: (days: number) => void;
};

export function StatsHeader({
  children,
  selection,
  customDays,
  onSelectionChange,
  onCustomDaysChange,
}: StatsHeaderProps) {
  const { t } = useTranslation("common");

  return (
    <header className="flex flex-col gap-4 md:flex-row md:flex-wrap md:items-end md:justify-between">
      {children}
      <div className="flex w-full flex-col gap-3 sm:flex-row sm:items-end md:w-auto">
        <label className="text-text-muted grid w-full gap-2 text-xs font-bold sm:w-auto">
          {t("statistics.range_label")}
          <select
            className="h-control-icon rounded-dashboard-control border-border-subtle bg-surface-soft text-text-primary focus:border-accent focus-visible:outline-accent w-full cursor-pointer border px-3 text-sm transition outline-none focus-visible:outline-2 focus-visible:outline-offset-2 sm:min-w-36"
            onChange={(event) => onSelectionChange(event.target.value as StatsRangeSelection)}
            value={selection}
          >
            {STATS_RANGES.map((option) => (
              <option key={option} value={option}>
                {option === "custom"
                  ? t("statistics.range_custom")
                  : t("statistics.range_days", { count: Number(option) })}
              </option>
            ))}
          </select>
        </label>
        {selection === "custom" ? (
          <label className="text-text-muted grid w-full gap-2 text-xs font-bold sm:w-auto">
            {t("statistics.custom_days_label")}
            <input
              className="h-control-icon rounded-dashboard-control border-border-subtle bg-surface-soft text-text-primary focus:border-accent focus-visible:outline-accent w-full border px-3 text-sm font-normal transition outline-none focus-visible:outline-2 focus-visible:outline-offset-2 sm:w-28"
              max={MAX_CUSTOM_DAYS}
              min={MIN_CUSTOM_DAYS}
              onChange={(event) => onCustomDaysChange(event.target.valueAsNumber)}
              type="number"
              value={customDays}
            />
          </label>
        ) : null}
      </div>
    </header>
  );
}
