import { Navigate, Route, Routes } from "react-router-dom";

import { WeightCreatePage } from "./pages/WeightCreatePage";
import { WeightHistoryPage } from "./pages/WeightHistoryPage";

export function WeightsRouter() {
  return (
    <Routes>
      <Route element={<Navigate replace to="history" />} index />
      <Route element={<WeightHistoryPage />} path="history" />
      <Route element={<WeightCreatePage />} path="new" />
    </Routes>
  );
}
