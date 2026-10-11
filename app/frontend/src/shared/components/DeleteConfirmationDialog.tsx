import { useEffect, useId, useRef } from "react";
import { useTranslation } from "react-i18next";

type DeleteConfirmationDialogProps = {
  confirmLabel?: string;
  message: string;
  onCancel: () => void;
  onConfirm: () => void;
};

export function DeleteConfirmationDialog({
  confirmLabel,
  message,
  onCancel,
  onConfirm,
}: DeleteConfirmationDialogProps) {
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
        {t("delete_confirmation.title")}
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
          className="bg-status-danger text-text-inverse focus-visible:outline-status-danger rounded-dashboard-control cursor-pointer px-4 py-2 text-sm font-bold transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 active:opacity-90"
          onClick={onConfirm}
          type="button"
        >
          {confirmLabel ?? t("actions.delete")}
        </button>
      </div>
    </dialog>
  );
}
