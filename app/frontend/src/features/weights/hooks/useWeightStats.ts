import useSWR from "swr";

import { addDays } from "@/shared/lib/date/getLocalDateString";

import { getWeights } from "../api/weights.api";
import { weightsKeys } from "../api/weights.keys";
import type { WeightApiResponse } from "../api/weights.types";

type WeightStatsSource = {
  weights: WeightApiResponse[];
  previousWeight: WeightApiResponse | null;
};

const MAX_PAGE_SIZE = 100;

export function useWeightStats(fromDate: string, toDate: string) {
  const { data, error, isLoading } = useSWR(
    weightsKeys.statistics(fromDate, toDate),
    () => getWeightStatsSource(fromDate, toDate),
  );

  return {
    weights: data?.weights ?? [],
    previousWeight: data?.previousWeight ?? null,
    error,
    isLoading,
  };
}

async function getWeightStatsSource(
  fromDate: string,
  toDate: string,
): Promise<WeightStatsSource> {
  const [weights, previousResponse] = await Promise.all([
    getAllWeightsInRange(fromDate, toDate),
    getWeights({
      page: 1,
      per_page: 1,
      to_date: addDays(fromDate, -1),
    }),
  ]);

  return {
    weights,
    previousWeight: previousResponse.items[0] ?? null,
  };
}

async function getAllWeightsInRange(
  fromDate: string,
  toDate: string,
): Promise<WeightApiResponse[]> {
  const firstPage = await getWeights({
    page: 1,
    per_page: MAX_PAGE_SIZE,
    from_date: fromDate,
    to_date: toDate,
  });
  const pageCount = Math.ceil(firstPage.total / MAX_PAGE_SIZE);

  if (pageCount <= 1) {
    return firstPage.items;
  }

  const remainingPages = await Promise.all(
    Array.from({ length: pageCount - 1 }, (_, index) =>
      getWeights({
        page: index + 2,
        per_page: MAX_PAGE_SIZE,
        from_date: fromDate,
        to_date: toDate,
      }),
    ),
  );

  return [firstPage, ...remainingPages].flatMap((page) => page.items);
}
