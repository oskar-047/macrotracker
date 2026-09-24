import i18n from "i18next";
import LanguageDetector from "i18next-browser-languagedetector";
import { initReactI18next } from "react-i18next";

import enCommon from "./locales/en/common.json";
import enDays from "./locales/en/days.json";
import enMeals from "./locales/en/meals.json";
import enWeights from "./locales/en/weights.json";
import esCommon from "./locales/es/common.json";
import esDays from "./locales/es/days.json";
import esMeals from "./locales/es/meals.json";
import esWeights from "./locales/es/weights.json";

const resources = {
  en: {
    common: enCommon,
    days: enDays,
    meals: enMeals,
    weights: enWeights,
  },
  es: {
    common: esCommon,
    days: esDays,
    meals: esMeals,
    weights: esWeights,
  },
} as const;

void i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources,
    fallbackLng: "en",
    defaultNS: "common",
    ns: ["common", "days", "meals", "weights"],
    supportedLngs: ["en", "es"],
    nonExplicitSupportedLngs: true,
    load: "all",
    detection: {
      order: ["querystring", "localStorage", "navigator"],
      lookupQuerystring: "lang",
      lookupLocalStorage: "lang",
      caches: ["localStorage"],
    },
    interpolation: {
      escapeValue: false,
    },
  });

export { i18n };
