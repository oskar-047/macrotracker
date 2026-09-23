import useSWR from "swr";

import { getOAuthAccounts } from "../api/settings.api";
import { settingsKeys } from "../api/settings.keys";

export function useOAuthAccounts() {
  const { data, error, isLoading } = useSWR(settingsKeys.oauthAccounts, getOAuthAccounts);

  return {
    oauthAccounts: data?.items ?? [],
    error,
    isError: Boolean(error),
    isLoading,
  };
}
