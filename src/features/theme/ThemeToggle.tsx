import { useTranslation } from "react-i18next";
import { IconButton } from "@/components/Button";
import { useAppDispatch } from "@/store/hooks";
import { themeChanged } from "@/store/uiSlice";
import { useResolvedTheme } from "./ThemeSync";

export function ThemeToggle() {
  const { t } = useTranslation();
  const dispatch = useAppDispatch();
  const isDark = useResolvedTheme() === "dark";
  return (
    <IconButton
      icon={isDark ? "sun" : "moon"}
      label={isDark ? t("theme.toLight") : t("theme.toDark")}
      onClick={() => dispatch(themeChanged(isDark ? "light" : "dark"))}
    />
  );
}
