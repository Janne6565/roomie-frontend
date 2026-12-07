import { useEffect } from "react";
import { useAppSelector } from "@/store/hooks";

const dark = globalThis.matchMedia?.("(prefers-color-scheme: dark)");

/** Puts the resolved theme on <html data-theme>; follows the system until the user picks one. */
export function ThemeSync() {
  const preference = useAppSelector((s) => s.ui.theme);
  useEffect(() => {
    const apply = () => {
      const resolved = preference === "system" ? (dark?.matches ? "dark" : "light") : preference;
      document.documentElement.dataset.theme = resolved;
      document
        .querySelector('meta[name="theme-color"]')
        ?.setAttribute("content", resolved === "dark" ? "#131312" : "#F3F1EC");
    };
    apply();
    dark?.addEventListener("change", apply);
    return () => dark?.removeEventListener("change", apply);
  }, [preference]);
  return null;
}

export function resolvedTheme(): "light" | "dark" {
  return document.documentElement.dataset.theme === "dark" ? "dark" : "light";
}
