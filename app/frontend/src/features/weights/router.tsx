import { Navigate, Route, Routes } from "react-router-dom";

import { WeightPage } from "./pages/WeightPage";

export function WeightsRouter() {
  return (
    <Routes>
      <Route element={<WeightPage />} index />
    </Routes>
  );
}
