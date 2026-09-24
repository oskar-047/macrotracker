import { Navigate, Route, Routes } from "react-router-dom";

import { WeightPage } from "./pages/WeightPage";

export function WeightsRouter() {
  return (
    <Routes>
      <Route element={<WeightPage />} index />
      <Route element={<Navigate replace to="/weight" />} path="new" />
    </Routes>
  );
}
