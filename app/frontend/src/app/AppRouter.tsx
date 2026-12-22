import { useLayoutEffect } from "react";
import { Navigate, Route, Routes, useLocation } from "react-router-dom";

import { NotFoundPage } from "./pages/NotFoundPage";
import { PrivacyPolicyPage } from "./pages/PrivacyPolicyPage";
import { ProtectedRoute } from "@/features/auth/components/ProtectedRoute";
import { AuthPage } from "@/features/auth/pages/AuthPage";
import { ConsentPage } from "@/features/auth/pages/ConsentPage";
import { AuthErrorPage } from "@/features/auth/pages/AuthErrorPage";
import { SessionExpiredPage } from "@/features/auth/pages/SessionExpiredPage";
import { HomePage } from "@/features/days/pages/HomePage";
import { StatisticsPage } from "@/features/days/pages/StatisticsPage";
import { WelcomePage } from "@/features/foods/pages/WelcomePage";
import { FoodsRouter } from "@/features/foods/router";
import { SettingsPage } from "@/features/settings/pages/SettingsPage";
import { DeleteAccountPage } from "@/features/settings/pages/DeleteAccountPage";
import { ExportDataPage } from "@/features/settings/pages/ExportDataPage";
import { WeightsRouter } from "@/features/weights/router";
import { AppShell } from "@/shared/components/AppShell";

export function AppRouter() {
  const { pathname } = useLocation();

  useLayoutEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, [pathname]);

  return (
    <Routes>
      <Route element={<PrivacyPolicyPage />} path="/privacy-policy" />
      <Route element={<AuthPage />} path="/login" />
      <Route element={<AuthPage />} path="/register" />
      <Route element={<ConsentPage />} path="/consent" />
      <Route element={<AuthErrorPage />} path="/auth/error" />
      <Route element={<SessionExpiredPage />} path="/session-expired" />
      <Route element={<ProtectedRoute />}>
        <Route element={<AppShell />}>
          <Route element={<Navigate replace to="/home" />} path="/" />
          <Route element={<HomePage />} path="/home" />
          <Route element={<WelcomePage />} path="/welcome" />
          <Route element={<FoodsRouter />} path="/foods/*" />
          <Route element={<WeightsRouter />} path="/weight/*" />
          <Route element={<StatisticsPage />} path="/statistics" />
          <Route element={<SettingsPage />} path="/settings" />
          <Route element={<DeleteAccountPage />} path="/settings/delete-account" />
          <Route element={<ExportDataPage />} path="/settings/export-data" />
        </Route>
      </Route>
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
