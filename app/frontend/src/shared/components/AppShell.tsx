import { Link, Outlet, useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";

import { LanguageSelect } from "@/shared/i18n/components/LanguageSelect";
import { getDateOrToday } from "@/shared/lib/date/getLocalDateString";
import { ThemeSelect } from "@/shared/theme-system/components/ThemeSelect";

import { AppFooter } from "./AppFooter";

const headerSelectClassName =
  "border-border-subtle !w-auto h-control-date rounded-dashboard-control bg-surface-card px-3 text-xs text-text-primary focus-visible:outline-accent focus-visible:outline-2 focus-visible:outline-offset-2";

export function AppShell() {
  const { t } = useTranslation("common");
  const { pathname, search } = useLocation();
  const selectedDate = new URLSearchParams(search).get("date");
  const homeLink =
    (pathname === "/foods" || pathname === "/home") && selectedDate
      ? `/home?date=${getDateOrToday(selectedDate)}`
      : "/home";

  return (
    <div className="bg-surface-page text-text-primary min-h-screen">
      <div className="max-w-layout-content px-layout-page-inline mx-auto">
        <header className="pt-layout-page-block">
          <nav
            aria-label={t("app.main_navigation")}
            className="flex flex-wrap items-center justify-between gap-3"
          >
            <div className="flex items-center gap-3">
              {pathname !== "/home" ? (
                <Link
                  aria-label={t("navigation.back_home")}
                  className="border-border-subtle focus-visible:outline-accent size-control-icon rounded-dashboard-control bg-surface-card text-text-primary hover:bg-surface-soft active:bg-surface-soft grid cursor-pointer place-items-center border transition hover:scale-[1.04] focus-visible:outline-2 focus-visible:outline-offset-2 active:scale-[1.04]"
                  to={homeLink}
                >
                  <ArrowLeftIcon />
                </Link>
              ) : null}
              <Link
                className="text-text-primary cursor-pointer text-2xl font-bold tracking-tight transition-transform hover:scale-[1.02] active:scale-[1.02]"
                to={homeLink}
              >
                {t("app.name")}
              </Link>
            </div>
            <div className="ml-auto flex flex-wrap items-center justify-end gap-2">
              <LanguageSelect labelClassName="sr-only" selectClassName={headerSelectClassName} />
              <ThemeSelect labelClassName="sr-only" selectClassName={headerSelectClassName} />
              <Link
                aria-label={t("navigation.settings")}
                className="border-border-subtle focus-visible:outline-accent size-control-icon rounded-dashboard-control bg-surface-card text-text-primary hover:bg-surface-soft active:bg-surface-soft grid cursor-pointer place-items-center border transition hover:scale-[1.04] focus-visible:outline-2 focus-visible:outline-offset-2 active:scale-[1.04]"
                to="/settings"
              >
                <SettingsIcon />
              </Link>
            </div>
          </nav>
        </header>
        <div className="pt-layout-page-block pb-layout-footer-offset">
          <Outlet />
        </div>
        <AppFooter />
      </div>
    </div>
  );
}

function ArrowLeftIcon() {
  return (
    <svg aria-hidden="true" fill="none" height="18" viewBox="0 0 24 24" width="18">
      <path
        d="m15 18-6-6 6-6"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="2"
      />
    </svg>
  );
}

function SettingsIcon() {
  return (
    <svg aria-hidden="true" fill="none" height="18" viewBox="0 0 24 24" width="18">
      <path
        d="M12 15.25A3.25 3.25 0 1 0 12 8.75a3.25 3.25 0 0 0 0 6.5Z"
        stroke="currentColor"
        strokeWidth="1.8"
      />
      <path
        d="m19.43 15.04.05.05-1.72 2.98-.08-.03-1.98-.8a7.42 7.42 0 0 1-1.66.96l-.3 2.12-.07.03H10.2l-.07-.03-.3-2.12a7.42 7.42 0 0 1-1.66-.96l-1.98.8-.08.03-1.72-2.98.05-.05 1.68-1.32a7.3 7.3 0 0 1 0-1.92L4.44 10.5l-.05-.05 1.72-2.98.08.03 1.98.8a7.4 7.4 0 0 1 1.66-.96l.3-2.12.07-.03h3.47l.07.03.3 2.12a7.4 7.4 0 0 1 1.66.96l1.98-.8.08-.03 1.72 2.98-.05.05-1.68 1.32c.1.63.1 1.29 0 1.92l1.68 1.32Z"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.4"
      />
    </svg>
  );
}
