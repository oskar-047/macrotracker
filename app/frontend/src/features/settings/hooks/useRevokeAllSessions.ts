import { useSWRConfig } from "swr";
import useSWRMutation from "swr/mutation";

import { makeMutation } from "@/shared/lib/swr/makeMutation";

import { revokeAllSessions } from "../api/settings.api";
import { settingsKeys } from "../api/settings.keys";

export function useRevokeAllSessions() {
  const { mutate } = useSWRConfig();
  const mutation = useSWRMutation(settingsKeys.allSessions, makeMutation(revokeAllSessions));

  async function revoke() {
    await mutation.trigger(undefined);
    await mutate(settingsKeys.currentUser, null, { revalidate: false });
  }

  return {
    revokeAllSessions: revoke,
    error: mutation.error,
    isRevoking: mutation.isMutating,
  };
}
