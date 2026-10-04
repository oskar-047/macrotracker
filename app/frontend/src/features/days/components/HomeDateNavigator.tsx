import type { ChangeEvent } from "react";
import { useTranslation } from "react-i18next";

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
  const { t } = useTranslation("days");

  function handleDateChange(event: ChangeEvent<HTMLInputElement>) {
    if (event.target.value) {
      onDateChange(event.target.value);
    }
  }

  return (
    <div className="flex w-full min-w-0 items-center gap-2">
      <button
        aria-label={t("date_navigation.previous_day")}
        className="border-border-subtle text-text-muted focus-visible:outline-accent size-control-date rounded-dashboard-control bg-surface-soft grid shrink-0 cursor-pointer place-items-center border transition-transform hover:scale-[1.04] focus-visible:outline-2 focus-visible:outline-offset-2 active:scale-[1.04]"
        onClick={onPreviousDay}
        type="button"
      >
        <ChevronLeftIcon />
      </button>
      <input
        aria-label={t("date_navigation.selected_date")}
        className="border-border-subtle text-text-muted focus-visible:outline-accent h-control-date rounded-dashboard-control bg-surface-soft min-w-0 flex-1 cursor-pointer border px-3 text-xs transition-transform hover:scale-[1.02] focus-visible:outline-2 focus-visible:outline-offset-2 active:scale-[1.02]"
        onChange={handleDateChange}
        type="date"
        value={selectedDate}
      />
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
