import useSWRMutation from "swr/mutation";

import { CURRENT_SESSION_URL, CURRENT_USER_URL, revokeCurrentSession } from "../api/auth.api";
import { useSWRConfig } from "swr";

export function useLogout() {
  const { mutate } = useSWRConfig();
  const logoutMutation = useSWRMutation(CURRENT_SESSION_URL, revokeCurrentSession);

  async function logout() {
    await logoutMutation.trigger();
    await mutate(CURRENT_USER_URL, null, { revalidate: false });
  }

  return { ...logoutMutation, trigger: logout };
}
