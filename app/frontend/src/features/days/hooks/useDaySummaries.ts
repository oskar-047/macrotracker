import useSWR from "swr";

import { getDaySummaries } from "../api/days.api";
import { daysKeys } from "../api/days.keys";
import type { DaySummaryListApiFilters } from "../api/days.types";

export function useDaySummaries(fromDate: string, toDate: string) {
  const filters: DaySummaryListApiFilters = {
    from_date: fromDate,
    to_date: toDate,
  };
  const { data, error, isLoading } = useSWR(daysKeys.summaries(filters), () =>
    getDaySummaries(filters),
  );

  return {
    summaries: data?.items ?? [],
    error,
    isLoading,
  };
}
