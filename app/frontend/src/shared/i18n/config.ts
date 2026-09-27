import i18n from "i18next";
import LanguageDetector from "i18next-browser-languagedetector";
import { initReactI18next } from "react-i18next";

import enCommon from "./locales/en/common.json";
import enDays from "./locales/en/days.json";
import enFoods from "./locales/en/foods.json";
import enMeals from "./locales/en/meals.json";
import enSettings from "./locales/en/settings.json";
import enWeights from "./locales/en/weights.json";
import esCommon from "./locales/es/common.json";
import esDays from "./locales/es/days.json";
import esFoods from "./locales/es/foods.json";
import esMeals from "./locales/es/meals.json";
import esSettings from "./locales/es/settings.json";
import esWeights from "./locales/es/weights.json";

const resources = {
  en: {
    common: enCommon,
    days: enDays,
    foods: enFoods,
    meals: enMeals,
    settings: enSettings,
    weights: enWeights,
  },
  es: {
    common: esCommon,
    days: esDays,
    foods: esFoods,
    meals: esMeals,
    settings: esSettings,
    weights: esWeights,
  },
} as const;

function updateDocumentLanguage(language: string) {
  document.documentElement.lang = language;
  document.title = i18n.t("app.title", { lng: language });
}

i18n.on("languageChanged", updateDocumentLanguage);

void i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources,
    fallbackLng: "en",
    defaultNS: "common",
    ns: ["common", "days", "foods", "meals", "settings", "weights"],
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
  })
  .then(() => {
    updateDocumentLanguage(i18n.resolvedLanguage ?? i18n.language);
  });

export { i18n };
