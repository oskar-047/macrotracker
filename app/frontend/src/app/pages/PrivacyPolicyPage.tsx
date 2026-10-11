import { useEffect } from "react";
import Markdown from "react-markdown";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";

import privacyPolicyEn from "@legal/privacy-policy-v1.0.0.en.md?raw";
import privacyPolicyEs from "@legal/privacy-policy-v1.0.0.es.md?raw";
import { LanguageSelect } from "@/shared/i18n/components/LanguageSelect";

export function PrivacyPolicyPage() {
  const { t, i18n } = useTranslation("common");
  const language = (i18n.resolvedLanguage ?? i18n.language).split("-")[0];
  const policy = language === "es" ? privacyPolicyEs : privacyPolicyEn;

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, []);

  return (
    <main className="bg-surface-page text-text-primary px-layout-page-inline py-layout-page-block min-h-screen">
      <article
        className="wrap-break mx-auto max-w-3xl leading-relaxed"
        lang={language === "es" ? "es" : "en"}
      >
        <div className="mb-6 flex items-center justify-between gap-3">
          <Link
            aria-label={t("navigation.back_home")}
            className="border-border-subtle focus-visible:outline-accent size-control-icon rounded-dashboard-control bg-surface-card text-text-primary hover:bg-surface-soft active:bg-surface-soft grid cursor-pointer place-items-center border transition hover:scale-[1.04] focus-visible:outline-2 focus-visible:outline-offset-2 active:scale-[1.04]"
            to="/home"
          >
            <svg aria-hidden="true" fill="none" height="18" viewBox="0 0 24 24" width="18">
              <path
                d="m15 18-6-6 6-6"
                stroke="currentColor"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
              />
            </svg>
          </Link>
          <LanguageSelect
            labelClassName="sr-only"
            selectClassName="border-border-subtle w-auto! h-control-date rounded-dashboard-control bg-surface-card px-3 text-xs text-text-primary focus-visible:outline-accent focus-visible:outline-2 focus-visible:outline-offset-2"
          />
        </div>
        <Markdown
          components={{
            h1: ({ children }) => (
              <h1 className="mb-6 text-3xl font-bold tracking-tight">{children}</h1>
            ),
            h2: ({ children }) => <h2 className="mt-8 mb-4 text-xl font-bold">{children}</h2>,
            h3: ({ children }) => <h3 className="mt-6 mb-3 text-lg font-semibold">{children}</h3>,
            p: ({ children }) => <p className="mb-4">{children}</p>,
            ul: ({ children }) => <ul className="mb-4 list-disc space-y-2 pl-6">{children}</ul>,
            a: ({ children, href }) => (
              <a
                className="text-accent underline underline-offset-4 hover:no-underline focus-visible:outline-2 focus-visible:outline-offset-2 active:no-underline"
                href={href}
              >
                {children}
              </a>
            ),
          }}
        >
          {policy}
        </Markdown>
      </article>
    </main>
  );
}
