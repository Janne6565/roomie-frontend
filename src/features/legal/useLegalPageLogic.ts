import { useTranslation } from "react-i18next";
import { IMPRESSUM } from "./impressum";
import { PRIVACY_POLICY } from "./privacyPolicy";
import type { LegalDocument, LegalLanguage } from "./types";

const DOCUMENTS: Readonly<Record<LegalDocument["id"], LegalDocument>> = {
  privacy: PRIVACY_POLICY,
  impressum: IMPRESSUM,
};

export function useLegalPageLogic(id: LegalDocument["id"]) {
  const { i18n } = useTranslation();
  const language: LegalLanguage = i18n.language.startsWith("de") ? "de" : "en";
  return { document: DOCUMENTS[id], language };
}
