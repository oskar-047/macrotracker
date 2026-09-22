import useSWRMutation from "swr/mutation";
import { useSWRConfig } from "swr";

import { revokeCurrentSession } from "../api/auth.api";
import { authKeys } from "../api/auth.keys";

export function useLogout() {
  const { mutate } = useSWRConfig();
  const logoutMutation = useSWRMutation(authKeys.currentSession, revokeCurrentSession);

  async function logout() {
    await logoutMutation.trigger();
    await mutate(authKeys.currentUser, null, { revalidate: false });
  }

  return { ...logoutMutation, trigger: logout };
}
