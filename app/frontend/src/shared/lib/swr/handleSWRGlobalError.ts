import type { NavigateFunction } from "react-router-dom";

import { HttpError } from "@/shared/api/HttpError";

export function handleSWRGlobalError(
  error: unknown,
  navigate: NavigateFunction,
): void {
  if (!(error instanceof HttpError) || error.status !== 401) {
    return;
  }

  navigate("/session-expired", { replace: true });
}
