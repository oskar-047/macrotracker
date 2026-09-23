import { useSWRConfig } from "swr";
import useSWRMutation from "swr/mutation";

import { makeMutation } from "@/shared/lib/swr/makeMutation";

import { patchCurrentUser } from "../api/settings.api";
import { settingsKeys } from "../api/settings.keys";
import type { CurrentUserUpdateApiRequest } from "../api/settings.types";

export function usePatchCurrentUser() {
  const { mutate } = useSWRConfig();
  const mutation = useSWRMutation(settingsKeys.currentUser, makeMutation(patchCurrentUser));

  async function patch(data: CurrentUserUpdateApiRequest) {
    const user = await mutation.trigger(data);
    await mutate(settingsKeys.currentUser, user, { revalidate: false });
    return user;
  }

  return { patchCurrentUser: patch, error: mutation.error, isPatching: mutation.isMutating };
}
