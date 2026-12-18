import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";

import { LanguageSelect } from "@/shared/i18n/components/LanguageSelect";

import { startGoogleOAuthLogin } from "../api/auth.api";

export function AuthPage() {
  const { t } = useTranslation("common");
  const [isRedirectingToOAuth, setIsRedirectingToOAuth] = useState(false);

  function handleGoogleLogin(): void {
    setIsRedirectingToOAuth(true);
    startGoogleOAuthLogin();
  }

  return (
    <main className="bg-surface-page px-layout-page-inline py-layout-page-block text-text-primary grid min-h-screen grid-rows-[1fr_auto_1fr] gap-6">
      <LanguageSelect
        className="self-start justify-self-end"
        labelClassName="sr-only"
        selectClassName="h-control-date rounded-dashboard-control focus-visible:outline-accent text-xs focus-visible:outline-2 focus-visible:outline-offset-2"
      />
      <section
        className="w-full max-w-md justify-self-center text-center"
        aria-labelledby="auth-title"
      >
        <h1 className="text-auth-title font-bold tracking-tight" id="auth-title">
          {t("app.name")}
        </h1>
        <p className="mt-auth-title-description text-auth-description text-text-muted">
          {t("auth.description")}
        </p>
        <button
          className="group mt-auth-description-button h-auth-google-button max-w-auth-google-button rounded-auth-google-button border-border-auth-google bg-surface-auth-google px-auth-google-button-inline font-auth-google-button text-auth-google-button text-text-auth-google focus-visible:outline-accent disabled:border-border-auth-google-disabled disabled:bg-surface-auth-google-disabled relative inline-flex min-w-min cursor-pointer appearance-none items-center overflow-hidden border text-center tracking-[0.015625rem] whitespace-nowrap transition-[background-color,border-color,box-shadow] duration-218 hover:shadow-[0_1px_2px_0_rgb(60_64_67/0.30),0_1px_3px_1px_rgb(60_64_67/0.15)] focus-visible:outline-2 focus-visible:outline-offset-2 active:shadow-[0_1px_2px_0_rgb(60_64_67/0.30),0_1px_3px_1px_rgb(60_64_67/0.15)] disabled:pointer-events-none disabled:cursor-default"
          disabled={isRedirectingToOAuth}
          onClick={handleGoogleLogin}
          type="button"
        >
          <div className="duration-218ms group-hover:bg-surface-auth-google-state group-focus:bg-surface-auth-google-state group-active:bg-surface-auth-google-state pointer-events-none absolute inset-0 opacity-0 transition-opacity group-hover:opacity-[0.08] group-focus:opacity-[0.12] group-active:opacity-[0.08]" />
          <div className="relative flex size-full flex-nowrap items-center justify-between">
            <div
              className={`mr-auth-google-icon-gap size-auth-google-icon min-w-auth-google-icon ${
                isRedirectingToOAuth ? "opacity-[0.38]" : ""
              }`}
            >
              <svg aria-hidden="true" className="block size-full" viewBox="0 0 48 48">
                <path
                  d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
                  fill="#EA4335"
                />
                <path
                  d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
                  fill="#4285F4"
                />
                <path
                  d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
                  fill="#FBBC05"
                />
                <path
                  d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
                  fill="#34A853"
                />
                <path d="M0 0h48v48H0z" fill="none" />
              </svg>
            </div>
            <span
              className={`grow overflow-hidden align-top font-medium text-ellipsis ${
                isRedirectingToOAuth ? "opacity-[0.38]" : ""
              }`}
            >
              {t(isRedirectingToOAuth ? "auth.google_redirecting" : "auth.google_continue")}
            </span>
            <span className="hidden">{t("auth.google_continue")}</span>
          </div>
        </button>
        <p className="mt-6 text-sm">
          <Link
            className="text-text-muted focus-visible:outline-accent hover:text-text-primary active:text-text-primary underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2"
            to="/privacy-policy"
          >
            {t("legal.privacy_policy")}
          </Link>
        </p>
      </section>
    </main>
  );
}
