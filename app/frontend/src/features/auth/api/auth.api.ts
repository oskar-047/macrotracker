import { http } from "@/shared/api/http";

import { authKeys } from "./auth.keys";
import type { CurrentUserApiResponse } from "./auth.types";

const GOOGLE_OAUTH_LOGIN_URL = "/auth/google/login";

export function getCurrentUser(): Promise<CurrentUserApiResponse> {
  return http<CurrentUserApiResponse>(authKeys.currentUser);
}

export function startGoogleOAuthLogin(): void {
  window.location.assign(GOOGLE_OAUTH_LOGIN_URL);
}

export function revokeCurrentSession(): Promise<void> {
  return http<void>(authKeys.currentSession, {
    method: "DELETE",
  });
}
