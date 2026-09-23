import type React from "react";
import { useCallback, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { SWRConfig, useSWRConfig } from "swr";

import { authKeys } from "@/features/auth/api/auth.keys";
import { handleSWRGlobalError } from "@/shared/lib/swr/handleSWRGlobalError";
import { ThemeProvider } from "@/shared/theme-system/ThemeProvider";

type AppProvidersProps = {
  children: React.ReactNode;
};

export function AppProviders({ children }: AppProvidersProps) {
  const navigate = useNavigate();
  const { mutate } = useSWRConfig();
  const onError = useCallback(
    (error: unknown) => {
      void handleSWRGlobalError(error, navigate, mutate, authKeys.currentUser);
    },
    [mutate, navigate],
  );
  const swrConfig = useMemo(() => ({ onError }), [onError]);

  return (
    <SWRConfig value={swrConfig}>
      <ThemeProvider>{children}</ThemeProvider>
    </SWRConfig>
  );
}
