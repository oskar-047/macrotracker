import useSWR from "swr";
import type { CurrentUserApiResponse } from "../api/auth.types";
import { getCurrentUser } from "../api/auth.api";
import { authKeys } from "../api/auth.keys";
import { HttpError } from "@/shared/api/HttpError";

type UseCurrentSessionResult = {
  currentUser: CurrentUserApiResponse | null;
  error: unknown;
  isLoading: boolean;
};

export function useCurrentSession(): UseCurrentSessionResult {
  const { data, error, isLoading } = useSWR<CurrentUserApiResponse>(
    authKeys.currentUser,
    getCurrentUser,
  );

  if (error) {
    if (error instanceof HttpError && error.status === 401) {
      return { currentUser: null, error: null, isLoading: false };
    }
    return { currentUser: null, error: error, isLoading: false };
  }

  return { currentUser: data ?? null, error: null, isLoading: isLoading };
}
