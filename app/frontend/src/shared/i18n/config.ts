import i18n from "i18next";
import LanguageDetector from "i18next-browser-languagedetector";
import { initReactI18next } from "react-i18next";

import enCommon from "./locales/en/common.json";
import enDays from "./locales/en/days.json";
import esCommon from "./locales/es/common.json";
import esDays from "./locales/es/days.json";

const resources = {
  en: {
    common: enCommon,
    days: enDays,
  },
  es: {
    common: esCommon,
    days: esDays,
  },
} as const;

void i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources,
    fallbackLng: "en",
    defaultNS: "common",
    ns: ["common", "days"],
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
