import { Route, Routes } from "react-router-dom";

import { FoodCreatePage } from "./pages/FoodCreatePage";
import { FoodEditPage } from "./pages/FoodEditPage";
import { FoodsPage } from "./pages/FoodsPage";

export function FoodsRouter() {
  return (
    <Routes>
      <Route element={<FoodsPage />} index />
      <Route element={<FoodCreatePage />} path="new" />
      <Route element={<FoodEditPage />} path=":foodId/edit" />
    </Routes>
  );
}
