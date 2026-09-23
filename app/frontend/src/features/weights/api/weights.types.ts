export type WeightUpsertApiRequest = {
  date: string;
  weight: number;
};

export type WeightApiResponse = {
  id: number;
  date: string;
  weight: string;
};

export type WeightListApiResponse = {
  items: WeightApiResponse[];
  page: number;
  per_page: number;
  total: number;
};

export type WeightListApiFilters = {
  page?: number;
  per_page?: number;
  from_date?: string;
  to_date?: string;
};
