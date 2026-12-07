import { useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { Icon } from "@/components/Icon";

/** The header search; ⌘K / Ctrl+K focuses it from anywhere on the page. */
export function SearchBox({
  value,
  onChange,
}: {
  readonly value: string;
  readonly onChange: (value: string) => void;
}) {
  const { t } = useTranslation();
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        input.current?.focus();
      }
    };
    globalThis.addEventListener("keydown", onKey);
    return () => globalThis.removeEventListener("keydown", onKey);
  }, []);
  return (
    <label className="flex h-10 flex-[0_1_420px] items-center gap-2.5 rounded-xl bg-sunken px-3.5 text-muted max-md:order-last max-md:flex-[1_1_100%]">
      <Icon name="search" size={17} strokeWidth={1.9} />
      <input
        ref={input}
        type="search"
        aria-label={t("apartments.search")}
        placeholder={t("apartments.search")}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="min-w-0 flex-1 bg-transparent text-sm text-ink outline-none placeholder:text-muted"
      />
      <kbd className="rounded-md border border-line2 px-1.5 py-0.5 font-mono text-xs font-medium">⌘K</kbd>
    </label>
  );
}
