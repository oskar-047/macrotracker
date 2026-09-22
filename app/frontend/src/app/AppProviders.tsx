import type React from "react";
import { useCallback, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { SWRConfig } from "swr";

import { handleSWRGlobalError } from "@/shared/lib/swr/handleSWRGlobalError";
import { ThemeProvider } from "@/shared/theme-system/ThemeProvider";

type AppProvidersProps = {
  children: React.ReactNode;
};

export function AppProviders({ children }: AppProvidersProps) {
  const navigate = useNavigate();
  const onError = useCallback(
    (error: unknown) => handleSWRGlobalError(error, navigate),
    [navigate],
  );
  const swrConfig = useMemo(() => ({ onError }), [onError]);

  return (
    <SWRConfig value={swrConfig}>
      <ThemeProvider>{children}</ThemeProvider>
    </SWRConfig>
  );
}
