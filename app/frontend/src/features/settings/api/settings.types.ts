import type { CurrentUserApiResponse } from "@/features/auth/api/auth.types";

export type CurrentUserUpdateApiRequest = {
  name?: string;
  kcal_objective?: number;
  protein_objective?: number;
  carbs_objective?: number;
  fat_objective?: number;
};

export type CurrentUserUpdateApiResponse = CurrentUserApiResponse;

export type OAuthAccountApiResponse = {
  id: number;
  provider: string;
  email: string;
};

export type OAuthAccountListApiResponse = {
  items: OAuthAccountApiResponse[];
};
