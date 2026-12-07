import { useTranslation } from "react-i18next";
import { type LegalLanguage, PRIVACY_POLICY } from "./privacyPolicy";

export function usePrivacyPageLogic() {
  const { i18n } = useTranslation();
  const language: LegalLanguage = i18n.language.startsWith("de") ? "de" : "en";
  return { document: PRIVACY_POLICY, language };
}
