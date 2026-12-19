import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";

import { useCurrentUser } from "@/features/auth/hooks/useCurrentUser";
import { useLogout } from "@/features/auth/hooks/useLogout";
import { DefaultFoodsImport } from "@/features/foods/components/DefaultFoodsImport";
import { useImportDefaultFoods } from "@/features/foods/hooks/useImportDefaultFoods";
import { ApiErrorMessage } from "@/shared/components/ApiErrorMessage";

import { AccountSettingsForm } from "../components/AccountSettingsForm";
import { HealthConsentSettings } from "../components/HealthConsentSettings";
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
  } = useCurrentUser();
  const accountsQuery = useOAuthAccounts();
  const patchMutation = usePatchCurrentUser();
  const importMutation = useImportDefaultFoods();
  const deleteOAuthAccountMutation = useDeleteOAuthAccount();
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
            deleteOAuthAccountMutation.error ??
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

        {currentUser && !currentUser.default_foods_imported ? (
          <section
            aria-labelledby="settings-default-foods-title"
            className="mt-layout-section rounded-dashboard-panel border-border-subtle bg-surface-soft p-layout-card-compact border"
          >
            <h2
              className="text-text-primary text-xl font-bold tracking-tight"
              id="settings-default-foods-title"
            >
              {t("import.title", { ns: "foods" })}
            </h2>
            <DefaultFoodsImport
              error={importMutation.error}
              isImporting={importMutation.isImporting}
              onImport={importMutation.importDefaultFoods}
            />
          </section>
        ) : importMutation.importedCount ? (
          <p className="text-status-success mt-layout-section text-sm font-bold" role="status">
            {t("import.success", { ns: "foods", count: importMutation.importedCount })}
          </p>
        ) : null}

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
                      disabled={deleteOAuthAccountMutation.isDeleting}
                      onClick={() => void deleteOAuthAccountMutation.deleteOAuthAccount(account.id)}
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

        <section
          aria-labelledby="settings-export-data-title"
          className="mt-layout-section rounded-dashboard-panel border-border-subtle bg-surface-soft p-layout-card-compact border"
        >
          <h2
            className="text-text-primary text-xl font-bold tracking-tight"
            id="settings-export-data-title"
          >
            {t("export_data.title")}
          </h2>
          <p className="text-text-muted mt-4 text-sm">{t("export_data.description")}</p>
          <button
            className="h-control-icon rounded-dashboard-control border-border-subtle bg-surface-card text-text-primary hover:bg-surface-raised active:bg-surface-raised focus-visible:outline-accent mt-4 cursor-pointer border px-5 text-sm font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
            disabled={!currentUser}
            onClick={() => navigate("/settings/export-data")}
            type="button"
          >
            {t("export_data.title")}
          </button>
        </section>

        <HealthConsentSettings />

        <section
          aria-labelledby="settings-delete-account-title"
          className="mt-layout-section rounded-dashboard-panel border-status-danger bg-surface-soft p-layout-card-compact border"
        >
          <h2
            className="text-text-primary text-xl font-bold tracking-tight"
            id="settings-delete-account-title"
          >
            {t("delete_account.title")}
          </h2>
          <p className="text-text-muted mt-4 text-sm">{t("delete_account.description")}</p>
          <button
            className="bg-status-danger text-text-inverse focus-visible:outline-status-danger h-control-icon rounded-dashboard-control mt-4 cursor-pointer px-5 text-sm font-bold transition-opacity focus-visible:outline-2 focus-visible:outline-offset-2 enabled:hover:opacity-90 enabled:active:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
            disabled={!currentUser}
            onClick={() => navigate("/settings/delete-account")}
            type="button"
          >
            {t("delete_account.submit")}
          </button>
        </section>
      </section>
      <footer className="mt-layout-section text-center text-sm">
        <Link
          className="text-text-muted focus-visible:outline-accent hover:text-text-primary active:text-text-primary underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2"
          to="/privacy-policy"
        >
          {t("legal.privacy_policy", { ns: "common" })}
        </Link>
      </footer>
    </main>
  );
}
