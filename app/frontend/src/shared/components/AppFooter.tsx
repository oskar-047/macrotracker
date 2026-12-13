import { NavLink, useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";

import { getDateOrToday } from "@/shared/lib/date/getLocalDateString";

const actionLayoutClassName =
  "flex min-h-control-icon items-center justify-center gap-2 rounded-dashboard-control px-2 text-xs font-bold sm:text-sm";
const interactiveActionClassName = `${actionLayoutClassName} focus-visible:outline-accent cursor-pointer transition hover:scale-[1.02] active:scale-[1.02] focus-visible:outline-2 focus-visible:outline-offset-2`;
const unavailableActionClassName = `${actionLayoutClassName} cursor-default text-text-muted opacity-70`;

function getActionClassName(isActive: boolean): string {
  const stateClassName = isActive
    ? "bg-surface-navigation-active text-text-navigation-active hover:bg-surface-navigation-active-hover active:bg-surface-navigation-active-hover"
    : "text-text-muted hover:bg-surface-soft active:bg-surface-soft hover:text-text-primary active:text-text-primary";

  return `${interactiveActionClassName} ${stateClassName}`;
}

export function AppFooter() {
  const { t } = useTranslation("common");
  const { pathname, search } = useLocation();
  const foodsLink =
    pathname === "/home" || pathname === "/foods"
      ? `/foods?date=${getDateOrToday(new URLSearchParams(search).get("date"))}`
      : "/foods";

  return (
    <footer className="max-w-layout-content px-layout-page-inline pb-layout-page-block fixed inset-x-0 bottom-0 z-20 mx-auto w-full">
      <nav
        aria-label={t("footer.navigation_label")}
        className="border-border-subtle rounded-dashboard-card bg-surface-floating grid grid-cols-3 gap-1 border p-2 backdrop-blur-sm"
      >
        <NavLink className={({ isActive }) => getActionClassName(isActive)} end to={foodsLink}>
          <PlusIcon />
          <span>{t("footer.register_meal")}</span>
        </NavLink>
        <NavLink className={({ isActive }) => getActionClassName(isActive)} end to="/weight">
          <ScaleIcon />
          <span>{t("footer.register_weight")}</span>
        </NavLink>
        <button className={unavailableActionClassName} disabled type="button">
          <StatisticsIcon />
          <span>
            {t("footer.statistics")}{" "}
            <span className="text-xs font-normal">({t("footer.not_available")})</span>
          </span>
        </button>
      </nav>
      <p className="text-text-muted pointer-events-none fixed bottom-1 left-2 text-xs leading-none opacity-70">
        v0.1.0-beta.3
      </p>
      <p className="text-text-muted pointer-events-none fixed right-2 bottom-1 text-xs leading-none opacity-70">
        {t("footer.made_by", { name: "Oscar" })}
      </p>
    </footer>
  );
}

function PlusIcon() {
  return (
    <svg aria-hidden="true" fill="none" height="18" viewBox="0 0 24 24" width="18">
      <path d="M12 5v14M5 12h14" stroke="currentColor" strokeLinecap="round" strokeWidth="2" />
    </svg>
  );
}

function ScaleIcon() {
  return (
    <svg aria-hidden="true" fill="none" height="18" viewBox="0 0 24 24" width="18">
      <path
        d="M5.5 20h13l-1.2-10.5H6.7L5.5 20Z"
        stroke="currentColor"
        strokeLinejoin="round"
        strokeWidth="1.7"
      />
      <path
        d="M9 9.5a3 3 0 0 1 6 0M12 9.5l1.7-2.2"
        stroke="currentColor"
        strokeLinecap="round"
        strokeWidth="1.7"
      />
    </svg>
  );
}

function StatisticsIcon() {
  return (
    <svg aria-hidden="true" fill="none" height="18" viewBox="0 0 24 24" width="18">
      <path
        d="M5 19V9m4 10V5m4 14v-7m4 7V8m3 11H3"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.7"
      />
    </svg>
  );
}
