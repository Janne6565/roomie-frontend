import { Link } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";

/** Privacy and Impressum, side by side; on the welcome screen and under each legal page. */
export function LegalLinks() {
  const { t } = useTranslation();
  const className = "text-[13px] text-muted underline-offset-2 hover:underline";
  return (
    <nav className="flex justify-center gap-4">
      <Link to="/privacy" className={className}>
        {t("legal.privacy")}
      </Link>
      <Link to="/impressum" className={className}>
        {t("legal.impressum")}
      </Link>
    </nav>
  );
}
