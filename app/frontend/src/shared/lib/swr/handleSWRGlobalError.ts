import type { NavigateFunction } from "react-router-dom";
import type { ScopedMutator } from "swr";

import { HttpError } from "@/shared/api/HttpError";

export async function handleSWRGlobalError(
  error: unknown,
  navigate: NavigateFunction,
  mutate: ScopedMutator,
  currentUserKey: string,
): Promise<void> {
  if (!(error instanceof HttpError) || error.status !== 401) {
    return;
  }

  await mutate(currentUserKey, null, { revalidate: false });
  navigate("/session-expired", { replace: true });
}
