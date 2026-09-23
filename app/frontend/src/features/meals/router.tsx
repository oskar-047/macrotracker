import { Route, Routes } from "react-router-dom";

import { MealCreatePage } from "./pages/MealCreatePage";
import { MealEditPage } from "./pages/MealEditPage";
import { MealsPage } from "./pages/MealsPage";

export function MealsRouter() {
  return (
    <Routes>
      <Route element={<MealsPage />} index />
      <Route element={<MealCreatePage />} path="new" />
      <Route element={<MealEditPage />} path=":mealId/edit" />
    </Routes>
  );
}
