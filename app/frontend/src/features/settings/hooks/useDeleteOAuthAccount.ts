import { useSWRConfig } from "swr";
import useSWRMutation from "swr/mutation";

import { makeMutation } from "@/shared/lib/swr/makeMutation";

import { deleteOAuthAccount } from "../api/settings.api";
import { settingsKeys } from "../api/settings.keys";

export function useDeleteOAuthAccount() {
  const { mutate } = useSWRConfig();
  const mutation = useSWRMutation(settingsKeys.oauthAccounts, makeMutation(deleteOAuthAccount));

  async function remove(oauthAccountId: number) {
    await mutation.trigger(oauthAccountId);
    await mutate(settingsKeys.oauthAccounts);
  }

  return {
    deleteOAuthAccount: remove,
    error: mutation.error,
    isDeleting: mutation.isMutating,
  };
}
