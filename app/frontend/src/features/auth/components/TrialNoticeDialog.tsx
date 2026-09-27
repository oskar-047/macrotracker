import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";

const NOTICE_DELAY_MS = 5000;

type TrialNoticeDialogProps = {
  onAccept: () => void;
};

export function TrialNoticeDialog({ onAccept }: TrialNoticeDialogProps) {
  const { t } = useTranslation("common");
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [remainingSeconds, setRemainingSeconds] = useState(5);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    dialog.showModal();

    return () => {
      if (dialog.open) dialog.close();
    };
  }, []);

  useEffect(() => {
    const endsAt = Date.now() + NOTICE_DELAY_MS;
    const intervalId = window.setInterval(() => {
      setRemainingSeconds(Math.max(0, Math.ceil((endsAt - Date.now()) / 1000)));
    }, 100);

    return () => window.clearInterval(intervalId);
  }, []);

  function handleAccept(): void {
    if (remainingSeconds > 0) return;

    dialogRef.current?.close();
    onAccept();
  }

  return (
    <dialog
      aria-describedby="trial-notice-description"
      aria-labelledby="trial-notice-title"
      className="m-auto max-h-[calc(100dvh-2rem)] w-[calc(100vw-2rem)] max-w-md overflow-y-auto rounded-dashboard-card border border-border-subtle bg-surface-card p-layout-card text-text-primary backdrop:bg-surface-page/80 backdrop:backdrop-blur-sm"
      onCancel={(event) => event.preventDefault()}
      ref={dialogRef}
    >
      <h2 className="text-xl font-bold" id="trial-notice-title">
        {t("auth.trial_notice.title")}
      </h2>
      <p className="mt-4 text-base leading-relaxed text-text-muted" id="trial-notice-description">
        {t("auth.trial_notice.description")}
      </p>
      <p aria-live="polite" className="mt-5 text-sm text-text-muted" role="status">
        {remainingSeconds > 0
          ? t("auth.trial_notice.wait", { count: remainingSeconds })
          : t("auth.trial_notice.ready")}
      </p>
      <button
        className="mt-3 w-full rounded-dashboard-control bg-accent px-4 py-3 font-semibold text-text-inverse transition-opacity focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-50"
        disabled={remainingSeconds > 0}
        onClick={handleAccept}
        type="button"
      >
        {t("auth.trial_notice.accept")}
      </button>
    </dialog>
  );
}
