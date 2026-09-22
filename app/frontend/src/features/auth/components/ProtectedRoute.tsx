import { Navigate, Outlet, useLocation } from "react-router-dom";

import { useCurrentSession } from "../hooks/useCurrentSession";

export function ProtectedRoute() {
  const { currentUser, error, isLoading } = useCurrentSession();
  const location = useLocation();

  if (isLoading) {
    return <p>Checking your session...</p>;
  }

  if (error) {
    return <p>Unable to verify your session. Please try again.</p>;
  }

  if (!currentUser) {
    const returnTo = `${location.pathname}${location.search}${location.hash}`;

    return <Navigate replace state={{ returnTo }} to="/login" />;
  }

  return <Outlet />;
}
