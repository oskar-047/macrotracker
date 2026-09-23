import useSWR from "swr";

import { getDaySummary } from "../api/days.api";
import { daysKeys } from "../api/days.keys";

export function useDaySummary(date: string) {
  const { data, error, isLoading } = useSWR(daysKeys.summary(date), () => getDaySummary(date));

  return { summary: data, error, isError: Boolean(error), isLoading };
}
