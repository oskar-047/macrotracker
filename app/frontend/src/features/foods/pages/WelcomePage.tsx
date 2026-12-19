import { useTranslation } from "react-i18next";
import { Navigate, useNavigate } from "react-router-dom";

import { useCurrentUser } from "@/features/auth/hooks/useCurrentUser";

import { DefaultFoodsImport } from "../components/DefaultFoodsImport";
import { useImportDefaultFoods } from "../hooks/useImportDefaultFoods";

export function WelcomePage() {
  const { t } = useTranslation("foods");
  const navigate = useNavigate();
  const { currentUser } = useCurrentUser();
  const importMutation = useImportDefaultFoods();

  if (currentUser?.default_foods_imported) {
    return <Navigate replace to="/home" />;
  }

  return (
    <main className="rounded-dashboard-card border-border-subtle bg-surface-card p-layout-card mx-auto max-w-2xl border">
      <h1 className="text-2xl font-bold tracking-tight">{t("import.welcome_title")}</h1>
      <DefaultFoodsImport
        error={importMutation.error}
        isImporting={importMutation.isImporting}
        onImport={importMutation.importDefaultFoods}
        onSkip={() => navigate("/home", { replace: true })}
      />
      <p className="text-text-muted mt-4 text-sm">{t("import.skip_hint")}</p>
    </main>
  );
}
