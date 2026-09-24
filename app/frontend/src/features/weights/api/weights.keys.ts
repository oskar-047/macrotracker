import { buildApiUrl } from "@/shared/api/buildApiUrl";

import type { WeightListApiFilters } from "./weights.types";

const WEIGHTS_BASE_URL = "/api/v1/weights";

export const weightsKeys = {
  all: WEIGHTS_BASE_URL,
  list: (filters: WeightListApiFilters = {}) => buildApiUrl(WEIGHTS_BASE_URL, filters),
  detail: (weightId: number) => `${WEIGHTS_BASE_URL}/${weightId}`,
  statistics: (fromDate: string, toDate: string) =>
    `${WEIGHTS_BASE_URL}/statistics-cache/${fromDate}/${toDate}`,
};
