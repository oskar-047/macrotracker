export type MealType = "breakfast" | "mid_morning" | "lunch" | "snack" | "dinner";

export type MealCreateApiRequest = {
  food_id: number;
  quantity: number;
  meal_date: string;
  meal_type: MealType;
};

export type MealUpdateApiRequest = {
  quantity?: number;
  meal_date?: string;
  meal_type?: MealType;
  consumed?: boolean;
};

export type MealApiResponse = {
  id: number;
  food_id: number;
  quantity: number;
  meal_date: string;
  meal_type: MealType;
  consumed: boolean;
};

export type MealListApiResponse = {
  items: MealApiResponse[];
  page: number;
  per_page: number;
  total: number;
};

export type MealListApiFilters = {
  page?: number;
  per_page?: number;
  from_date?: string;
  to_date?: string;
};

export type MealUpdateMutation = {
  mealId: number;
  data: MealUpdateApiRequest;
};
