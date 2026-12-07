import { useEffect, useSyncExternalStore } from "react";
import { useAppSelector } from "@/store/hooks";

const dark = globalThis.matchMedia?.("(prefers-color-scheme: dark)");

const subscribeSystem = (onChange: () => void) => {
  dark?.addEventListener("change", onChange);
  return () => dark?.removeEventListener("change", onChange);
};
const systemIsDark = () => dark?.matches ?? false;

/**
 * The theme in effect, from the user's pick or else the system setting. Derived from state, not
 * read off <html>, which <ThemeSync> only updates after the render that changed the pick.
 */
export function useResolvedTheme(): "light" | "dark" {
  const preference = useAppSelector((s) => s.ui.theme);
  const systemDark = useSyncExternalStore(subscribeSystem, systemIsDark, () => false);
  if (preference !== "system") return preference;
  return systemDark ? "dark" : "light";
}

/** Puts the resolved theme on <html data-theme>; follows the system until the user picks one. */
export function ThemeSync() {
  const resolved = useResolvedTheme();
  useEffect(() => {
    document.documentElement.dataset.theme = resolved;
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute("content", resolved === "dark" ? "#131312" : "#F3F1EC");
  }, [resolved]);
  return null;
}
