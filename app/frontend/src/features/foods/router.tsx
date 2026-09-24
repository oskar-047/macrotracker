import { Route, Routes } from "react-router-dom";

import { FoodsPage } from "./pages/FoodsPage";

export function FoodsRouter() {
  return (
    <Routes>
      <Route element={<FoodsPage />} index />
    </Routes>
  );
}
