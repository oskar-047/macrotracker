import { http } from "@/shared/api/http";

import { settingsKeys } from "./settings.keys";
import type {
  CurrentUserUpdateApiRequest,
  CurrentUserUpdateApiResponse,
  OAuthAccountListApiResponse,
} from "./settings.types";

export function patchCurrentUser(
  data: CurrentUserUpdateApiRequest,
): Promise<CurrentUserUpdateApiResponse> {
  return http<CurrentUserUpdateApiResponse>(settingsKeys.currentUser, {
    method: "PATCH",
    body: data,
  });
}

export function deleteCurrentUser(): Promise<void> {
  return http<void>(settingsKeys.currentUser, { method: "DELETE" });
}

export function exportCurrentUser(): Promise<Blob> {
  return http<Blob>(settingsKeys.dataExport, { responseType: "blob" });
}

export function getOAuthAccounts(): Promise<OAuthAccountListApiResponse> {
  return http<OAuthAccountListApiResponse>(settingsKeys.oauthAccounts);
}

export function deleteOAuthAccount(oauthAccountId: number): Promise<void> {
  return http<void>(`${settingsKeys.oauthAccounts}/${oauthAccountId}`, {
    method: "DELETE",
  });
}

export function revokeAllSessions(): Promise<void> {
  return http<void>(settingsKeys.allSessions, { method: "DELETE" });
}
