import { useTranslation } from "react-i18next";
import { IconButton } from "@/components/Button";
import { themeChanged } from "@/store/uiSlice";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { resolvedTheme } from "./ThemeSync";

export function ThemeToggle() {
  const { t } = useTranslation();
  const dispatch = useAppDispatch();
  // Re-render on change; the resolved value itself lives on <html>.
  useAppSelector((s) => s.ui.theme);
  const isDark = resolvedTheme() === "dark";
  return (
    <IconButton
      icon={isDark ? "sun" : "moon"}
      label={isDark ? t("theme.toLight") : t("theme.toDark")}
      onClick={() => dispatch(themeChanged(isDark ? "light" : "dark"))}
    />
  );
}
