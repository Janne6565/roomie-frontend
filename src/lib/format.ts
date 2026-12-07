import type { TFunction } from "i18next";

/** Lengths always in DM Mono with two decimals: "3.80 m" or "380 cm". */
export function formatLength(metres: number, units: "m" | "cm" = "m"): string {
  return units === "cm" ? `${Math.round(metres * 100)} cm` : `${metres.toFixed(2)} m`;
}

export function formatArea(squareMetres: number): string {
  return `${squareMetres.toFixed(1)} m²`;
}

export function formatCm(metres: number): string {
  return `${Math.round(metres * 100)}`;
}

/** "just now", "5 min ago", "yesterday", "3 days ago", else a short date. */
export function relativeTime(t: TFunction, epochMillis: number, now = Date.now(), locale = "en"): string {
  const minutes = Math.floor((now - epochMillis) / 60_000);
  if (minutes < 1) return t("time.justNow");
  if (minutes < 60) return t("time.minutes", { count: minutes });
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return t("time.hours", { count: hours });
  const days = Math.floor(hours / 24);
  if (days === 1) return t("time.yesterday");
  if (days < 7) return t("time.days", { count: days });
  return new Date(epochMillis).toLocaleDateString(locale, { day: "numeric", month: "short" });
}
