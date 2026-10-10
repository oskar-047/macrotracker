import { useSWRConfig } from "swr";
import useSWRMutation from "swr/mutation";

import { makeMutation } from "@/shared/lib/swr/makeMutation";

import { deleteCurrentUser } from "../api/settings.api";
import { settingsKeys } from "../api/settings.keys";

export function useDeleteCurrentUser() {
  const { mutate } = useSWRConfig();
  const mutation = useSWRMutation(settingsKeys.currentUser, makeMutation(deleteCurrentUser));

  async function remove() {
    await mutation.trigger(undefined, { revalidate: false });
    await mutate(() => true, undefined, { revalidate: false });
  }

  return {
    deleteCurrentUser: remove,
    error: mutation.error,
    isDeleting: mutation.isMutating,
  };
}
