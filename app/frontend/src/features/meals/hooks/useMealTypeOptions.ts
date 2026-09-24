import { useTranslation } from "react-i18next";

import { getMealTypeTranslationKey, mealTypes } from "../model/mealTypes";

export function useMealTypeOptions() {
  const { t } = useTranslation("meals");

  return mealTypes.map((value) => ({
    value,
    label: t(getMealTypeTranslationKey(value)),
  }));
}
