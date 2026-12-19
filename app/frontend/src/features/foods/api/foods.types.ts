export type FoodSortField = "name" | "kcal" | "protein" | "carbs" | "fat";
export type SortDirection = "asc" | "desc";

export type FoodCreateApiRequest = {
  name: string;
  kcal: number;
  protein: number;
  carbs: number;
  fat: number;
};

export type FoodImportApiRequest = {
  language: "en" | "es";
};

export type FoodImportApiResponse = {
  imported: number;
};

export type FoodUpdateApiRequest = {
  name: string;
};

export type FoodApiResponse = {
  id: number;
  name: string;
  kcal: string;
  protein: string;
  carbs: string;
  fat: string;
  is_deleted: boolean;
};

export type FoodListApiResponse = {
  items: FoodApiResponse[];
  page: number;
  per_page: number;
  total: number;
};

export type FoodListApiFilters = {
  name?: string;
  page?: number;
  per_page?: number;
  sort_by?: FoodSortField;
  direction?: SortDirection;
  include_deleted?: boolean;
};

export type FoodUpdateMutation = {
  foodId: number;
  data: FoodUpdateApiRequest;
};
