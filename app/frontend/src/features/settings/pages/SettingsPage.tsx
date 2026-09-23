import { useNavigate } from "react-router-dom";

import { useCurrentSession } from "@/features/auth/hooks/useCurrentSession";
import { useLogout } from "@/features/auth/hooks/useLogout";
import { ApiErrorMessage } from "@/shared/components/ApiErrorMessage";

import { AccountSettingsForm } from "../components/AccountSettingsForm";
import { useDeleteOAuthAccount } from "../hooks/useDeleteOAuthAccount";
import { useOAuthAccounts } from "../hooks/useOAuthAccounts";
import { usePatchCurrentUser } from "../hooks/usePatchCurrentUser";
import { useRevokeAllSessions } from "../hooks/useRevokeAllSessions";
import type { CurrentUserUpdateApiRequest } from "../api/settings.types";

export function SettingsPage() {
  const navigate = useNavigate();
  const { currentUser } = useCurrentSession();
  const accountsQuery = useOAuthAccounts();
  const patchMutation = usePatchCurrentUser();
  const deleteAccountMutation = useDeleteOAuthAccount();
  const logoutMutation = useLogout();
  const revokeAllMutation = useRevokeAllSessions();

  async function handleLogout() {
    await logoutMutation.trigger();
    navigate("/login", { replace: true });
  }

  async function handlePatchCurrentUser(data: CurrentUserUpdateApiRequest) {
    await patchMutation.patchCurrentUser(data);
  }

  async function handleRevokeAllSessions() {
    await revokeAllMutation.revokeAllSessions();
    navigate("/login", { replace: true });
  }

  return (
    <main className="grid gap-8">
      <h1 className="text-2xl font-bold">Settings</h1>
      <ApiErrorMessage
        error={
          patchMutation.error ??
          accountsQuery.error ??
          deleteAccountMutation.error ??
          logoutMutation.error ??
          revokeAllMutation.error
        }
      />
      <section className="grid gap-4">
        <h2 className="text-xl font-semibold">Account</h2>
        {currentUser ? (
          <AccountSettingsForm
            currentUser={currentUser}
            isSubmitting={patchMutation.isPatching}
            onSubmit={handlePatchCurrentUser}
          />
        ) : null}
      </section>
      <section className="grid gap-4">
        <h2 className="text-xl font-semibold">Connected accounts</h2>
        {accountsQuery.isLoading ? <p>Loading accounts...</p> : null}
        <ul>
          {accountsQuery.oauthAccounts.map((account) => (
            <li className="flex gap-3" key={account.id}>
              <span>
                {account.provider}: {account.email}
              </span>
              <button
                disabled={deleteAccountMutation.isDeleting}
                onClick={() => void deleteAccountMutation.deleteOAuthAccount(account.id)}
                type="button"
              >
                Remove
              </button>
            </li>
          ))}
        </ul>
      </section>
      <section className="flex gap-4">
        <button
          disabled={logoutMutation.isMutating}
          onClick={() => void handleLogout()}
          type="button"
        >
          Log out
        </button>
        <button
          disabled={revokeAllMutation.isRevoking}
          onClick={() => void handleRevokeAllSessions()}
          type="button"
        >
          Log out all devices
        </button>
      </section>
    </main>
  );
}
