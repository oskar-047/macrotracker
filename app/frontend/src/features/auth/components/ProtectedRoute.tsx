import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";

import { useCurrentSession } from "../hooks/useCurrentSession";

export function ProtectedRoute() {
  const { t } = useTranslation("common");
  const { currentUser, error, isLoading } = useCurrentSession();
  const location = useLocation();

  if (isLoading) {
    return (
      <main className="bg-surface-page px-layout-page-inline py-layout-page-block text-auth-description text-text-muted flex min-h-screen items-center justify-center">
        <p>{t("auth.checking_session")}</p>
      </main>
    );
  }

  if (error) {
    return (
      <main className="bg-surface-page px-layout-page-inline py-layout-page-block text-auth-description text-status-danger flex min-h-screen items-center justify-center">
        <p role="alert">{t("auth.session_check_error")}</p>
      </main>
    );
  }

  if (!currentUser) {
    const returnTo = `${location.pathname}${location.search}${location.hash}`;

    return <Navigate replace state={{ returnTo }} to="/login" />;
  }

  return <Outlet />;
}
