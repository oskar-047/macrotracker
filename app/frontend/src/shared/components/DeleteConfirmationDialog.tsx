import { useTranslation } from "react-i18next";

import { ConfirmationDialog } from "./ConfirmationDialog";

type DeleteConfirmationDialogProps = {
  confirmLabel?: string;
  message: string;
  onCancel: () => void;
  onConfirm: () => void;
};

export function DeleteConfirmationDialog({
  confirmLabel,
  ...props
}: DeleteConfirmationDialogProps) {
  const { t } = useTranslation("common");

  return (
    <ConfirmationDialog
      {...props}
      confirmLabel={confirmLabel ?? t("actions.delete")}
      title={t("delete_confirmation.title")}
      variant="danger"
    />
  );
}
