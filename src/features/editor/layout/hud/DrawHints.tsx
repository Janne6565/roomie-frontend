import { useTranslation } from "react-i18next";
import { cn } from "@/lib/utils";
import { snappingChanged } from "@/store/editorSlice";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import type { useWallTool } from "../tools/useWallTool";

/** Snap chips top left, keyboard hints bottom centre, and the typed-length field after Tab. */
export function DrawHints({ wall }: { readonly wall: ReturnType<typeof useWallTool> }) {
  const { t } = useTranslation();
  const dispatch = useAppDispatch();
  const snapping = useAppSelector((s) => s.editor.snapping);
  const units = useAppSelector((s) => s.editor.units);
  const chips = [
    { key: "grid" as const, label: t("layout.snap.grid") },
    { key: "angle" as const, label: "15° · 45° · 90°" },
    { key: "ends" as const, label: t("layout.snap.ends") },
    { key: "faces" as const, label: t("layout.snap.faces") },
  ];
  return (
    <>
      <div className="absolute top-3.5 left-4 flex flex-wrap items-center gap-1.5 rounded-[14px] bg-surface px-2 py-1.5 text-xs shadow-card">
        <span className="px-1.5 font-semibold text-ink2">{t("layout.snap.title")}</span>
        {chips.map((c) => (
          <button
            key={c.key}
            type="button"
            aria-pressed={snapping[c.key]}
            onClick={() => dispatch(snappingChanged({ [c.key]: !snapping[c.key] }))}
            className={cn(
              "flex h-[26px] items-center rounded-lg px-2.5",
              snapping[c.key] ? "bg-accent-soft font-semibold text-accent-ink" : "bg-sunken text-muted",
            )}
          >
            {c.label}
          </button>
        ))}
      </div>
      {wall.draft?.typed !== null && wall.draft?.typed !== undefined && (
        <form
          className="absolute top-16 left-1/2 flex -translate-x-1/2 items-center gap-2 rounded-xl bg-surface p-1.5 pl-3 shadow-pop"
          onSubmit={(e) => {
            e.preventDefault();
            wall.commitTyped();
          }}
        >
          <label htmlFor="typed-length" className="text-[13px] font-semibold text-ink2">
            {t("layout.typeLength")}
          </label>
          <input
            id="typed-length"
            inputMode="decimal"
            // biome-ignore lint/a11y/noAutofocus: opened on purpose by pressing Tab
            autoFocus
            value={wall.draft.typed}
            onChange={(e) => wall.setTyped(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Escape") wall.setTyped(null);
            }}
            className="h-8 w-24 rounded-lg border border-accent bg-surface2 px-2 font-mono text-sm outline-none"
          />
          <span className="pr-2 font-mono text-xs text-muted">{units}</span>
        </form>
      )}
      <div className="absolute bottom-4 left-1/2 flex -translate-x-1/2 gap-3.5 rounded-xl bg-surface px-3.5 py-2 text-xs whitespace-nowrap text-muted shadow-card max-md:hidden">
        <span>
          <b className="text-ink">{t("layout.keys.click")}</b> {t("layout.keys.place")}
        </span>
        <span>
          <b className="text-ink">Tab</b> {t("layout.keys.typeLength")}
        </span>
        <span>
          <b className="text-ink">Shift</b> {t("layout.keys.free")}
        </span>
        <span>
          <b className="text-ink">Esc</b> {t("layout.keys.finish")}
        </span>
      </div>
    </>
  );
}
