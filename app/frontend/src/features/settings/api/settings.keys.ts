import { authKeys } from "@/features/auth/api/auth.keys";

export const settingsKeys = {
  currentUser: authKeys.currentUser,
  dataExport: "/api/v1/users/me/export",
  oauthAccounts: "/api/v1/oauth-accounts",
  allSessions: "/api/v1/session/all",
};
