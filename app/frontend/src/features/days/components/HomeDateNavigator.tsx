import type { ChangeEvent } from "react";
import { useTranslation } from "react-i18next";

import { addDays, getLocalDateString } from "@/shared/lib/date/getLocalDateString";

type HomeDateNavigatorProps = {
  selectedDate: string;
  onDateChange: (date: string) => void;
  onPreviousDay: () => void;
  onNextDay: () => void;
};

export function HomeDateNavigator({
  selectedDate,
  onDateChange,
  onPreviousDay,
  onNextDay,
}: HomeDateNavigatorProps) {
  const { t, i18n } = useTranslation("days");
  const today = getLocalDateString();
  const locale = i18n.resolvedLanguage ?? i18n.language;
  const date = new Date(`${selectedDate}T12:00:00`);
  let dayLabel = date.toLocaleDateString(locale, { weekday: "long" });
  if (selectedDate === today) {
    dayLabel = t("date_navigation.today");
  } else if (selectedDate === addDays(today, -1)) {
    dayLabel = t("date_navigation.yesterday");
  }
  const fullDate = date.toLocaleDateString(locale, { dateStyle: "long" });

  function handleDateChange(event: ChangeEvent<HTMLInputElement>) {
    if (event.target.value) {
      onDateChange(event.target.value);
    }
  }

  return (
    <div className="flex min-w-0 items-center justify-center gap-2 sm:gap-6">
      <button
        aria-label={t("date_navigation.previous_day")}
        className="border-border-subtle text-text-muted focus-visible:outline-accent size-control-date rounded-dashboard-control bg-surface-soft grid shrink-0 cursor-pointer place-items-center border transition-transform hover:scale-[1.04] focus-visible:outline-2 focus-visible:outline-offset-2 active:scale-[1.04]"
        onClick={onPreviousDay}
        type="button"
      >
        <ChevronLeftIcon />
      </button>
      <div className="text-text-primary rounded-dashboard-control focus-within:outline-accent hover:text-accent active:text-accent grid min-w-0 items-center text-center transition-colors focus-within:outline-2 focus-within:outline-offset-2">
        <time
          aria-live="polite"
          className="col-start-1 row-start-1 py-1 text-xl font-semibold text-balance first-letter:uppercase sm:text-2xl"
          dateTime={selectedDate}
        >
          {dayLabel}, {fullDate}
        </time>
        <input
          aria-label={t("date_navigation.selected_date")}
          className="col-start-1 row-start-1 size-full min-w-0 cursor-pointer opacity-0"
          onChange={handleDateChange}
          onClick={(event) => event.currentTarget.showPicker?.()}
          onKeyDown={(event) => {
            if (event.key === "Enter" || event.key === " ") {
              event.preventDefault();
              event.currentTarget.showPicker?.();
            }
          }}
          type="date"
          value={selectedDate}
        />
      </div>
      <button
        aria-label={t("date_navigation.next_day")}
        className="border-border-subtle text-text-muted focus-visible:outline-accent size-control-date rounded-dashboard-control bg-surface-soft grid shrink-0 cursor-pointer place-items-center border transition-transform hover:scale-[1.04] focus-visible:outline-2 focus-visible:outline-offset-2 active:scale-[1.04]"
        onClick={onNextDay}
        type="button"
      >
        <ChevronRightIcon />
      </button>
    </div>
  );
}

function ChevronLeftIcon() {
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

function ChevronRightIcon() {
  return (
    <svg aria-hidden="true" fill="none" height="18" viewBox="0 0 24 24" width="18">
      <path
        d="m9 18 6-6-6-6"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="2"
      />
    </svg>
  );
}
