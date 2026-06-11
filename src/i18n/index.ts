import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import LanguageDetector from "i18next-browser-languagedetector";
import en from "./locales/en.json";
import ar from "./locales/ar.json";

function applyDir(lng: string) {
  const isAr = lng === "ar";
  document.documentElement.lang = lng;
  document.documentElement.dir = isAr ? "rtl" : "ltr";
}

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources: { en: { translation: en }, ar: { translation: ar } },
    supportedLngs: ["en", "ar"],
    fallbackLng: "en",
    interpolation: { escapeValue: false },
    detection: {
      order: ["localStorage", "navigator"],
      caches: ["localStorage"],
      lookupLocalStorage: "nashi_lang",
    },
  });

applyDir(i18n.language);
i18n.on("languageChanged", applyDir);

export default i18n;
