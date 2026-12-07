import { useTranslation } from "react-i18next";
import { Button } from "@/components/Button";
import { Icon } from "@/components/Icon";
import { NumberField } from "@/components/NumberField";
import { Segmented } from "@/components/Segmented";
import { Switch } from "@/components/Switch";
import { COLOURS, MATERIALS } from "@/domain/catalogue";
import { normaliseRotation } from "@/domain/furnish";
import { cn } from "@/lib/utils";
import { Panel, PanelFooter, PanelNote, PanelSection } from "../../shell/Panel";
import { RotationDial } from "./RotationDial";
import { useItemPanelLogic } from "./useItemPanelLogic";

export function ItemPanel({ itemId }: { readonly itemId: string }) {
  const { t } = useTranslation();
  const p = useItemPanelLogic(itemId);
  const { item, generic } = p;
  if (!item) return null;
  const cm = (m: number) => Math.round(m * 100);
  const dims = [
    {
      key: "width",
      label: t("furnish.item.width"),
      value: item.width,
      min: generic?.minWidth ?? 0.1,
      max: generic?.maxWidth ?? 6,
    },
    { key: "depth", label: t("furnish.item.depth"), value: item.depth, min: 0.05, max: 6 },
    { key: "height", label: t("furnish.item.height"), value: item.height, min: 0.01, max: 4 },
  ] as const;
  const lockLabel = item.locked ? t("furnish.item.unlock") : t("furnish.item.lock");
  return (
    <Panel
      label={t("layout.panel.label")}
      title={item.name}
      sub={
        item.source === "ikea"
          ? t("furnish.item.ikeaSub", { itemNo: item.type })
          : item.source === "polypizza"
            ? t("furnish.item.polySub", { creator: item.credit?.creator ?? "?" })
            : t("furnish.item.genericSub")
      }
      actions={
        <button
          type="button"
          aria-label={lockLabel}
          title={lockLabel}
          aria-pressed={item.locked}
          onClick={() => p.update({ locked: !item.locked })}
          className={cn(
            "flex size-8 items-center justify-center rounded-[9px]",
            item.locked ? "bg-accent-soft text-accent-ink" : "text-muted hover:bg-sunken",
          )}
        >
          <Icon name={item.locked ? "lock" : "unlock"} size={17} />
        </button>
      }
    >
      <PanelSection title={t("furnish.item.dimensions")}>
        <div className="grid grid-cols-3 gap-1.5">
          {dims.map((d) => (
            <NumberField
              key={d.key}
              label={d.label}
              value={cm(d.value)}
              unit="cm"
              decimals={0}
              min={cm(d.min)}
              max={cm(d.max)}
              compact
              onCommit={(v) => p.update({ [d.key]: v / 100 })}
            />
          ))}
        </div>
        {p.seats !== null && (
          <p className="m-0 flex gap-2 rounded-[10px] bg-accent-soft px-[11px] py-[9px] text-xs leading-snug text-accent-ink">
            <Icon name="drag" size={16} className="flex-none" />
            {t("furnish.item.seats", { width: cm(item.width), count: p.seats })}
          </p>
        )}
        {item.source === "ikea" && (
          <PanelNote>
            {t(
              item.modelPath
                ? "furnish.item.ikeaNote"
                : item.shape
                  ? "furnish.item.ikeaStandIn"
                  : "furnish.item.ikeaNoModel",
            )}
          </PanelNote>
        )}
        {item.source === "polypizza" && item.credit && (
          <PanelNote>
            {/* CC-BY asks for the creator, the licence and a link wherever the model is shown. */}
            {t("furnish.item.polyNote", { creator: item.credit.creator, licence: item.credit.licence })}{" "}
            <a href={item.credit.url} target="_blank" rel="noreferrer" className="text-accent-ink underline">
              {t("furnish.item.polySource")}
            </a>
          </PanelNote>
        )}
      </PanelSection>
      {item.source === "generic" && (
        <PanelSection title={t("furnish.item.colour")}>
          <div className="flex gap-2">
            {COLOURS.map((c) => (
              <button
                key={c.id}
                type="button"
                aria-label={t(`furnish.colour.${c.id}` as "furnish.colour.oat")}
                aria-pressed={item.color === c.hex}
                onClick={() => p.update({ color: c.hex })}
                className={cn(
                  "size-8 rounded-full",
                  item.color === c.hex
                    ? "ring-2 ring-accent ring-offset-2 ring-offset-surface"
                    : "shadow-[inset_0_0_0_1px_rgba(0,0,0,.08)]",
                )}
                style={{ background: c.hex }}
              />
            ))}
          </div>
          {generic?.category === "seating" && (
            <Segmented
              label={t("furnish.item.material")}
              size="sm"
              value={
                (MATERIALS as readonly string[]).includes(item.material)
                  ? (item.material as (typeof MATERIALS)[number])
                  : "linen"
              }
              onChange={(material) => p.update({ material })}
              options={MATERIALS.map((m) => ({ value: m, label: t(`furnish.material.${m}`) }))}
            />
          )}
        </PanelSection>
      )}
      <PanelSection title={t("furnish.item.placement")}>
        <div className="flex items-center gap-3.5">
          <RotationDial
            degrees={item.rotation}
            label={t("furnish.item.dial", { degrees: Math.round(item.rotation) })}
          />
          <div className="flex flex-1 flex-col gap-2">
            <NumberField
              label={t("furnish.item.rotation")}
              value={item.rotation}
              unit="°"
              decimals={0}
              compact
              onCommit={(v) => p.update({ rotation: normaliseRotation(v) })}
            />
            <NumberField
              label={t("furnish.item.elevation")}
              value={cm(item.elevation)}
              unit="cm"
              decimals={0}
              min={0}
              max={300}
              compact
              onCommit={(v) => p.update({ elevation: v / 100 })}
            />
          </div>
        </div>
        <Switch
          label={t("furnish.item.mirror")}
          checked={item.mirrored ?? false}
          onChange={(mirrored) => p.update({ mirrored })}
        />
        <Switch
          label={t("furnish.item.snapToWalls")}
          checked={p.ui.snapToWalls}
          onChange={p.ui.setSnapToWalls}
        />
        <Switch label={t("furnish.item.clearance")} checked={p.ui.clearance} onChange={p.ui.setClearance} />
      </PanelSection>
      {p.overlaps.length > 0 && (
        <div className="mx-[18px] mt-3.5 flex gap-2.5 rounded-xl bg-danger-soft px-3 py-[11px] text-xs leading-snug text-danger">
          <Icon name="warn" size={17} className="flex-none" />
          <span>
            <b>{t("furnish.overlap.title", { count: p.overlaps.length })}</b>{" "}
            {t("furnish.overlap.body", {
              name: item.name,
              other: p.overlapName ?? "",
              cm: Math.round((p.overlaps[0]?.depth ?? 0) * 100),
            })}{" "}
            <button type="button" onClick={p.nudgeApart} className="font-semibold underline">
              {t("furnish.overlap.nudge")}
            </button>
          </span>
        </div>
      )}
      <PanelFooter>
        <Button variant="secondary" size="md" icon="copy" className="flex-1" onClick={p.duplicate}>
          {t("furnish.item.duplicate")}
        </Button>
        <Button variant="danger" size="md" icon="trash" className="flex-1" onClick={p.remove}>
          {t("common.delete")}
        </Button>
      </PanelFooter>
    </Panel>
  );
}
