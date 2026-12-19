import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Link, useNavigate } from "react-router-dom";
import useSWR, { useSWRConfig } from "swr";
import useSWRMutation from "swr/mutation";

import consentEn from "@legal/health-consent-v1.0.0.en.md?raw";
import consentEs from "@legal/health-consent-v1.0.0.es.md?raw";
import { ApiErrorMessage } from "@/shared/components/ApiErrorMessage";
import { HttpError } from "@/shared/api/HttpError";
import { LanguageSelect } from "@/shared/i18n/components/LanguageSelect";
import { acceptHealthConsent, getPendingConsent, CONSENT_TEXT_VERSION } from "../api/consent.api";

export function ConsentPage() {
  const { t, i18n } = useTranslation("common");
  const navigate = useNavigate();
  const { mutate } = useSWRConfig();
  const [accepted, setAccepted] = useState(false);
  const pending = useSWR("/auth/consent", getPendingConsent, {
    shouldRetryOnError: false,
    onError: () => {
      // This page displays pending credential errors without a global redirect.
    },
  });
  const acceptance = useSWRMutation("/auth/consent", () => acceptHealthConsent());
  const language = (i18n.resolvedLanguage ?? i18n.language).split("-")[0];
  const isBusy = acceptance.isMutating;
  const expired = [pending.error, acceptance.error].some(
    (error) => error instanceof HttpError && error.status === 401,
  );
  const currentVersion = pending.data?.text_version === CONSENT_TEXT_VERSION;

  async function accept() {
    try {
      await acceptance.trigger(undefined, { revalidate: false });
      await mutate(() => true, undefined, { revalidate: false });
      navigate("/welcome", { replace: true });
    } catch {
      // The mutation error is displayed below.
    }
  }

  return (
    <main className="bg-surface-page text-text-primary px-layout-page-inline py-layout-page-block min-h-screen">
      <header className="mx-auto mb-6 flex max-w-2xl flex-wrap items-center justify-between gap-3">
        <span className="text-text-primary text-2xl font-bold tracking-tight">{t("app.name")}</span>
        <LanguageSelect
          className="ml-auto"
          labelClassName="sr-only"
          selectClassName="border-border-subtle w-auto! h-control-date rounded-dashboard-control bg-surface-card px-3 text-xs text-text-primary focus-visible:outline-accent focus-visible:outline-2 focus-visible:outline-offset-2"
        />
      </header>
      <section className="bg-surface-card border-border-subtle rounded-dashboard-card p-layout-card mx-auto max-w-2xl border">
        <h1 className="text-2xl font-bold">{t("consent.title")}</h1>
        <p className="text-text-muted mt-4">{t("consent.introduction")}</p>
        {expired ? (
          <p className="text-status-danger mt-4" role="alert">
            {t("consent.expired")}
          </p>
        ) : (
          <ApiErrorMessage error={pending.error ?? acceptance.error} />
        )}
        {!expired && pending.data && !currentVersion && (
          <p className="mt-4" role="alert">
            {t("consent.outdated")}
          </p>
        )}
        <label className="mt-6 flex items-start gap-3">
          <input
            checked={accepted}
            className="accent-accent mt-1 size-5 shrink-0"
            disabled={isBusy || !currentVersion || !!pending.error || expired}
            onChange={(event) => setAccepted(event.target.checked)}
            type="checkbox"
          />
          <span>{language === "es" ? consentEs.trim() : consentEn.trim()}</span>
        </label>
        <p className="text-text-muted mt-4 text-sm">{t("consent.withdrawal_notice")}</p>
        <Link
          className="text-accent mt-3 inline-block underline underline-offset-4 hover:no-underline focus-visible:outline-2 focus-visible:outline-offset-2 active:no-underline"
          to="/privacy-policy"
        >
          {t("legal.privacy_policy")}
        </Link>
        <div className="mt-6 flex flex-wrap gap-3">
          <button
            className="bg-accent text-text-inverse rounded-dashboard-control focus-visible:outline-accent cursor-pointer px-5 py-3 font-bold hover:opacity-90 active:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
            disabled={!accepted || !currentVersion || !!pending.error || isBusy || expired}
            onClick={() => void accept()}
            type="button"
          >
            {t("consent.accept")}
          </button>
          <Link
            className="border-border-subtle bg-surface-card text-text-primary rounded-dashboard-control focus-visible:outline-accent hover:bg-surface-soft active:bg-surface-soft inline-flex items-center justify-center border px-5 py-3 font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2"
            to="/login"
          >
            {t("auth.errors.login_action")}
          </Link>
        </div>
      </section>
    </main>
  );
}
