import { useTranslation } from "react-i18next";
import { Icon } from "@/components/Icon";
import { Segmented } from "@/components/Segmented";
import { cn } from "@/lib/utils";
import { useStatusBarLogic } from "./useStatusBarLogic";

export function StatusBar({ info }: { readonly info?: string }) {
  const { t } = useTranslation();
  const s = useStatusBarLogic();
  const zoomButton = "flex h-full w-8 items-center justify-center text-ink2 hover:bg-sunken";
  return (
    <footer className="flex min-h-11 flex-wrap items-center gap-2 border-t border-line bg-surface px-3 py-[5px] text-[13px] text-ink2">
      {/* biome-ignore lint/a11y/useSemanticElements: a fieldset cannot be laid out as this inline button strip */}
      <div
        role="group"
        aria-label={t("editor.zoom")}
        className="flex h-8 items-center overflow-hidden rounded-[10px] border border-line"
      >
        <button type="button" aria-label={t("editor.zoomOut")} className={zoomButton} onClick={s.zoomOut}>
          <Icon name="minus" size={16} />
        </button>
        <span className="min-w-12 text-center font-mono text-xs font-medium text-ink">{s.zoomPercent}%</span>
        <button type="button" aria-label={t("editor.zoomIn")} className={zoomButton} onClick={s.zoomIn}>
          <Icon name="plus" size={16} />
        </button>
        <button
          type="button"
          aria-label={t("editor.zoomFit")}
          title={t("editor.zoomFit")}
          className={cn(zoomButton, "border-l border-line")}
          onClick={s.fit}
        >
          <Icon name="fit" size={16} />
        </button>
      </div>
      <Toggle
        on={s.snapping.grid}
        onClick={s.toggleGrid}
        icon="grid"
        label={t("editor.grid")}
        detail="10 cm"
      />
      <Toggle
        on={s.snapping.angle || s.snapping.ends}
        onClick={s.toggleSnap}
        icon="snap"
        label={t("editor.snap")}
        detail="15° · ends"
      />
      <Segmented
        label={t("editor.units")}
        mono
        size="sm"
        value={s.units}
        onChange={s.setUnits}
        className="h-8 rounded-[10px] p-0.5 [&>button]:h-full [&>button]:w-[38px] [&>button]:flex-none"
        options={[
          { value: "m", label: "m" },
          { value: "cm", label: "cm" },
        ]}
      />
      <span className="flex-[1_1_40px]" />
      {info && <span className="text-ink2">{info}</span>}
      {s.pointer && (
        <span className="border-l border-line px-2 font-mono text-xs whitespace-pre text-muted">
          x {s.pointer.x.toFixed(2)} y {s.pointer.y.toFixed(2)} m
        </span>
      )}
      <span className="flex items-center gap-1.5 border-l border-line pl-2 text-xs text-muted">
        <Icon name={s.synced ? "cloudCheck" : "device"} size={15} />
        {s.synced ? t("editor.storedSynced") : t("editor.storedLocal")}
      </span>
    </footer>
  );
}

function Toggle({
  on,
  onClick,
  icon,
  label,
  detail,
}: {
  readonly on: boolean;
  readonly onClick: () => void;
  readonly icon: "grid" | "snap";
  readonly label: string;
  readonly detail: string;
}) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onClick}
      className={cn(
        "flex h-8 items-center gap-1.5 rounded-[10px] px-2.5 text-xs font-semibold",
        on ? "bg-accent-soft text-accent-ink" : "text-muted hover:bg-sunken",
      )}
    >
      <Icon name={icon} size={15} />
      {label} <span className="font-mono text-[11px] font-normal">{detail}</span>
    </button>
  );
}
