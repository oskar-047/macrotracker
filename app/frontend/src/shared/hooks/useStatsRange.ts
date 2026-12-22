import { useState } from "react";

import { addDays, getLocalDateString } from "@/shared/lib/date/getLocalDateString";

import { useDebouncedValue } from "./useDebouncedValue";

export const STATS_RANGES = ["7", "14", "30", "90", "custom"] as const;
export type StatsRangeSelection = (typeof STATS_RANGES)[number];
export const MIN_CUSTOM_DAYS = 1;
export const MAX_CUSTOM_DAYS = 365;
const DEFAULT_RANGE = "30";
const CUSTOM_DAYS_DEBOUNCE_MS = 300;

export function useStatsRange() {
  const [selection, setSelection] = useState<StatsRangeSelection>(DEFAULT_RANGE);
  const [customDays, setCustomDays] = useState<number | "">(Number(DEFAULT_RANGE));
  const debouncedDays = useDebouncedValue(customDays, CUSTOM_DAYS_DEBOUNCE_MS);
  const rangeDays = Number(selection === "custom" ? debouncedDays || DEFAULT_RANGE : selection);
  const toDate = getLocalDateString();
  const fromDate = addDays(toDate, 1 - rangeDays);

  function handleCustomDaysChange(days: number) {
    if (!Number.isFinite(days)) {
      setCustomDays("");
      return;
    }

    setCustomDays(Math.min(MAX_CUSTOM_DAYS, Math.max(MIN_CUSTOM_DAYS, Math.trunc(days))));
  }

  return {
    fromDate,
    toDate,
    rangeDays,
    controls: {
      selection,
      customDays,
      onSelectionChange: setSelection,
      onCustomDaysChange: handleCustomDaysChange,
    },
  };
}
