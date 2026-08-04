import { useCallback } from "react";
import { useTranslation } from "react-i18next";

import { getApiErrorMessage } from "@/shared/api/getApiErrorMessage";

export function useApiErrorMessage(): (error: unknown) => string {
  const { t } = useTranslation("common");

  return useCallback(
    (error: unknown) =>
      getApiErrorMessage(error, {
        defaultClientError: t("errors.client"),
        defaultServerError: t("errors.server"),
        fallback: t("errors.unknown"),
        statusMessages: {
          403: t("errors.403"),
          404: t("errors.404"),
          405: t("errors.405"),
          422: t("errors.422"),
        },
      }),
    [t],
  );
}
