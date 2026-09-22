import { http } from "@/shared/api/http";

import type { CurrentUserApiResponse } from "./auth.types";

export const CURRENT_USER_URL = "/api/v1/users/me";
export const CURRENT_SESSION_URL = "/api/v1/session/current";
const GOOGLE_OAUTH_LOGIN_URL = "/auth/google/login";

export function getCurrentUser(): Promise<CurrentUserApiResponse> {
  return http<CurrentUserApiResponse>(CURRENT_USER_URL, {
    credentials: "include",
  });
}

export function startGoogleOAuthLogin(): void {
  window.location.assign(GOOGLE_OAUTH_LOGIN_URL);
}

export function revokeCurrentSession(): Promise<void> {
  return http<void>(CURRENT_SESSION_URL, {
    credentials: "include",
    method: "DELETE",
  });
}
