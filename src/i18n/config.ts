import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import { setUnnamedRoomName } from "@/domain/rooms";
import { type AppLanguage, defaultNS, resources } from "./resources";

const LANGUAGE_KEY = "roomie-language";

/** Stored choice, else the browser's language if we have it, else English. */
export function initialLanguage(): AppLanguage {
  const stored = globalThis.localStorage?.getItem(LANGUAGE_KEY);
  if (stored && stored in resources) return stored as AppLanguage;
  const browser = globalThis.navigator?.language?.slice(0, 2);
  return browser && browser in resources ? (browser as AppLanguage) : "en";
}

export function changeLanguage(language: AppLanguage): void {
  globalThis.localStorage?.setItem(LANGUAGE_KEY, language);
  void i18n.changeLanguage(language);
  document.documentElement.lang = language;
}

void i18n.use(initReactI18next).init({
  resources,
  lng: initialLanguage(),
  fallbackLng: "en",
  defaultNS,
  interpolation: { escapeValue: false },
});

setUnnamedRoomName((n) => i18n.t("layout.room.unnamed", { n }));

export default i18n;
