import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";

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
  const { t } = useTranslation("settings");
  const navigate = useNavigate();
  const {
    currentUser,
    error: currentUserError,
    isLoading: isCurrentUserLoading,
  } = useCurrentSession();
  const accountsQuery = useOAuthAccounts();
  const patchMutation = usePatchCurrentUser();
  const deleteAccountMutation = useDeleteOAuthAccount();
  const logoutMutation = useLogout();
  const revokeAllMutation = useRevokeAllSessions();
  const [isProfileSaved, setIsProfileSaved] = useState(false);

  async function handleLogout() {
    await logoutMutation.trigger();
    navigate("/login", { replace: true });
  }

  async function handlePatchCurrentUser(data: CurrentUserUpdateApiRequest) {
    setIsProfileSaved(false);
    await patchMutation.patchCurrentUser(data);
    setIsProfileSaved(true);
  }

  async function handleRevokeAllSessions() {
    await revokeAllMutation.revokeAllSessions();
    navigate("/login", { replace: true });
  }

  return (
    <main>
      <section className="rounded-dashboard-card border-border-subtle bg-surface-card p-layout-card border">
        <header className="border-border-subtle pb-layout-section border-b">
          <h1 className="text-dashboard-title text-text-primary leading-none font-bold tracking-tight">
            {t("page.title")}
          </h1>
        </header>

        <ApiErrorMessage
          error={
            currentUserError ??
            patchMutation.error ??
            accountsQuery.error ??
            deleteAccountMutation.error ??
            logoutMutation.error ??
            revokeAllMutation.error
          }
        />

        <section aria-labelledby="settings-profile-title" className="pt-layout-section">
          <div className="rounded-dashboard-panel border-border-subtle bg-surface-soft p-layout-card-compact border">
            <h2
              className="text-text-primary text-xl font-bold tracking-tight"
              id="settings-profile-title"
            >
              {t("profile.title")}
            </h2>
            <div className="mt-layout-section">
              {isCurrentUserLoading ? (
                <p className="text-text-muted text-sm">{t("profile.loading")}</p>
              ) : currentUser ? (
                <>
                  {isProfileSaved ? (
                    <p className="text-status-success mb-4 text-sm font-bold" role="status">
                      {t("profile.saved")}
                    </p>
                  ) : null}
                  <AccountSettingsForm
                    currentUser={currentUser}
                    isSubmitting={patchMutation.isPatching}
                    onSubmit={handlePatchCurrentUser}
                  />
                </>
              ) : null}
            </div>
          </div>
        </section>

        <div className="mt-layout-section border-border-subtle gap-layout-section pt-layout-section grid border-t lg:grid-cols-2">
          <section className="rounded-dashboard-panel border-border-subtle bg-surface-soft p-layout-card-compact border">
            <h2 className="text-text-primary text-xl font-bold tracking-tight">
              {t("accounts.title")}
            </h2>
            {accountsQuery.isLoading ? (
              <p className="text-text-muted mt-4 text-sm">{t("accounts.loading")}</p>
            ) : accountsQuery.oauthAccounts.length === 0 ? (
              <p className="text-text-muted mt-4 text-sm">{t("accounts.empty")}</p>
            ) : (
              <ul className="mt-4 grid gap-3">
                {accountsQuery.oauthAccounts.map((account) => (
                  <li
                    className="rounded-dashboard-control border-border-raised bg-surface-raised p-layout-card-dense flex flex-col gap-3 border sm:flex-row sm:items-center sm:justify-between"
                    key={account.id}
                  >
                    <div className="min-w-0">
                      <p className="text-text-primary font-bold capitalize">{account.provider}</p>
                      <p className="text-text-muted truncate text-sm">{account.email}</p>
                    </div>
                    <button
                      className="border-status-danger text-status-danger focus-visible:outline-status-danger rounded-dashboard-control hover:bg-surface-card active:bg-surface-card cursor-pointer border px-3 py-2 text-xs font-bold transition hover:scale-[1.03] focus-visible:outline-2 focus-visible:outline-offset-2 active:scale-[1.03] disabled:cursor-not-allowed disabled:opacity-50"
                      disabled={deleteAccountMutation.isDeleting}
                      onClick={() => void deleteAccountMutation.deleteOAuthAccount(account.id)}
                      type="button"
                    >
                      {t("accounts.disconnect")}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="rounded-dashboard-panel border-border-subtle bg-surface-soft p-layout-card-compact border">
            <h2 className="text-text-primary text-xl font-bold tracking-tight">
              {t("sessions.title")}
            </h2>
            <div className="mt-layout-section grid gap-3">
              <button
                className="h-control-icon rounded-dashboard-control border-border-subtle bg-surface-card text-text-primary hover:bg-surface-raised active:bg-surface-raised focus-visible:outline-accent cursor-pointer border px-5 text-sm font-bold transition hover:scale-[1.01] focus-visible:outline-2 focus-visible:outline-offset-2 active:scale-[1.01] disabled:cursor-not-allowed disabled:opacity-50"
                disabled={logoutMutation.isMutating}
                onClick={() => void handleLogout()}
                type="button"
              >
                {logoutMutation.isMutating ? t("sessions.signing_out") : t("sessions.sign_out")}
              </button>
              <button
                className="border-status-danger text-status-danger focus-visible:outline-status-danger h-control-icon rounded-dashboard-control hover:bg-status-danger active:bg-status-danger hover:text-text-inverse active:text-text-inverse cursor-pointer border px-5 text-sm font-bold transition hover:scale-[1.01] focus-visible:outline-2 focus-visible:outline-offset-2 active:scale-[1.01] disabled:cursor-not-allowed disabled:opacity-50"
                disabled={revokeAllMutation.isRevoking}
                onClick={() => void handleRevokeAllSessions()}
                type="button"
              >
                {revokeAllMutation.isRevoking
                  ? t("sessions.signing_out_all")
                  : t("sessions.sign_out_all")}
              </button>
            </div>
          </section>
        </div>
      </section>
    </main>
  );
}
