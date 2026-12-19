import { useEffect, useId, useRef } from "react";
import { useTranslation } from "react-i18next";

type ConfirmationDialogProps = {
  title: string;
  confirmLabel: string;
  variant?: "primary" | "danger";
  message: string;
  onCancel: () => void;
  onConfirm: () => void;
};

export function ConfirmationDialog({
  title,
  confirmLabel,
  variant = "primary",
  message,
  onCancel,
  onConfirm,
}: ConfirmationDialogProps) {
  const { t } = useTranslation("common");
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const descriptionId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    dialog.showModal();

    return () => {
      if (dialog.open) dialog.close();
    };
  }, []);

  return (
    <dialog
      aria-describedby={descriptionId}
      aria-labelledby={titleId}
      className="rounded-dashboard-card border-border-subtle bg-surface-card p-layout-card text-text-primary backdrop:bg-surface-overlay m-auto max-h-[calc(100dvh-2rem)] w-[calc(100vw-2rem)] max-w-md overflow-y-auto border shadow-xl"
      onCancel={(event) => {
        event.preventDefault();
        onCancel();
      }}
      ref={dialogRef}
    >
      <h2 className="text-xl font-bold" id={titleId}>
        {title}
      </h2>
      <p className="text-text-muted mt-4 text-sm wrap-break-word" id={descriptionId}>
        {message}
      </p>
      <div className="mt-5 flex flex-wrap justify-end gap-2">
        <button
          className="border-border-subtle text-text-primary focus-visible:outline-accent rounded-dashboard-control hover:bg-surface-soft active:bg-surface-soft cursor-pointer border px-4 py-2 text-sm font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2"
          onClick={onCancel}
          type="button"
        >
          {t("actions.cancel")}
        </button>
        <button
          className={`text-text-inverse rounded-dashboard-control cursor-pointer px-4 py-2 text-sm font-bold transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 active:opacity-90 ${
            variant === "danger"
              ? "bg-status-danger focus-visible:outline-status-danger"
              : "bg-accent focus-visible:outline-accent"
          }`}
          onClick={onConfirm}
          type="button"
        >
          {confirmLabel}
        </button>
      </div>
    </dialog>
  );
}
