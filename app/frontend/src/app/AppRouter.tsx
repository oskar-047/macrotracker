import { Route, Routes } from "react-router-dom";

import { NotFoundPage } from "./pages/NotFoundPage";
import { ProtectedRoute } from "@/features/auth/components/ProtectedRoute";
import { AuthenticatedTestPage } from "@/features/auth/pages/AuthenticatedTestPage";
import { AuthPage } from "@/features/auth/pages/AuthPage";
import { SessionExpiredPage } from "@/features/auth/pages/SessionExpiredPage";

export function AppRouter() {
  return (
    <Routes>
      <Route element={<AuthPage />} path="/login" />
      <Route element={<AuthPage />} path="/register" />
      <Route element={<SessionExpiredPage />} path="/session-expired" />
      <Route element={<ProtectedRoute />}>
        <Route element={<AuthenticatedTestPage />} path="/test" />
      </Route>
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
