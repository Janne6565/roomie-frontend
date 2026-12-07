import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/Button";
import { NumberField } from "@/components/NumberField";
import { Slider } from "@/components/Slider";
import { Switch } from "@/components/Switch";
import { dist } from "@/domain/geometry";
import type { Underlay } from "@/domain/types";
import { db } from "@/local/db";
import { useAppSelector } from "@/store/hooks";
import { Panel, PanelFooter, PanelNote, PanelSection, PropertyNumber } from "../../shell/Panel";
import { useLayoutUi } from "../layoutUi";
import type { UnderlayImage } from "../useUnderlayImage";
import { unitField, usePlanEdit } from "./usePlanEdit";

export function UnderlayPanel({ image }: { readonly image: UnderlayImage }) {
  const { t } = useTranslation();
  const { plan, units, edit } = usePlanEdit();
  const apartmentId = useAppSelector((s) => s.editor.apartmentId);
  const ui = useLayoutUi();
  const [known, setKnown] = useState(3);
  const underlay = plan.underlay;
  if (!underlay) {
    return (
      <Panel
        label={t("layout.panel.label")}
        title={t("layout.underlay.title")}
        sub={t("layout.underlay.none")}
      >
        <PanelSection>
          <PanelNote>{t("layout.import.body")}</PanelNote>
          <Button icon="image" onClick={ui.pickImage}>
            {t("layout.import.choose")}
          </Button>
        </PanelSection>
      </Panel>
    );
  }
  const f = unitField(units);
  const update = (patch: Partial<Underlay>) => edit({ ...plan, underlay: { ...underlay, ...patch } });
  const picked = ui.scale.a && ui.scale.b ? dist(ui.scale.a, ui.scale.b) : null;

  const applyScale = () => {
    if (!picked || picked <= 0) return;
    const factor = known / picked;
    const anchor = ui.scale.a ?? { x: underlay.x, y: underlay.y };
    // Scale about the first picked point so it stays where the user clicked.
    update({
      metresPerPixel: underlay.metresPerPixel * factor,
      x: anchor.x + (underlay.x - anchor.x) * factor,
      y: anchor.y + (underlay.y - anchor.y) * factor,
    });
    ui.setScale({ picking: false, a: null, b: null });
  };

  return (
    <Panel
      label={t("layout.panel.label")}
      title={t("layout.underlay.title")}
      sub={`${underlay.name} · ${underlay.pixelWidth} × ${underlay.pixelHeight}`}
    >
      <PanelSection title={t("layout.underlay.image")}>
        <div className="flex flex-col gap-2 text-[13px] text-ink2">
          <span className="flex justify-between">
            {t("layout.underlay.opacity")}
            <span className="font-mono text-xs text-ink">{Math.round(underlay.opacity * 100)}%</span>
          </span>
          <Slider
            label={t("layout.underlay.opacity")}
            min={0.1}
            max={1}
            step={0.05}
            value={underlay.opacity}
            onChange={(opacity) => update({ opacity })}
          />
        </div>
        <PropertyNumber
          label={t("layout.underlay.rotation")}
          value={underlay.rotation}
          unit="°"
          decimals={1}
          onCommit={(rotation) => update({ rotation })}
        />
        <Switch
          label={t("layout.underlay.visible")}
          checked={underlay.visible}
          onChange={(visible) => update({ visible })}
        />
        <Switch
          label={t("layout.underlay.lock")}
          checked={underlay.locked}
          onChange={(locked) => update({ locked })}
        />
      </PanelSection>
      <PanelSection title={t("layout.underlay.scale")}>
        <div className="flex items-end gap-2">
          <NumberField
            label={t("layout.underlay.known")}
            value={f.show(known)}
            unit={f.unit}
            decimals={f.decimals}
            min={0}
            onCommit={(v) => setKnown(f.read(v))}
            compact
            className="flex-1"
          />
          {picked ? (
            <Button size="md" onClick={applyScale}>
              {t("common.apply")}
            </Button>
          ) : (
            <Button
              size="md"
              variant="secondary"
              icon="ruler"
              onClick={() => ui.setScale({ picking: true, a: null, b: null })}
            >
              {t("layout.underlay.pick")}
            </Button>
          )}
        </div>
        <span className="font-mono text-xs text-muted">
          {(underlay.metresPerPixel * 100).toFixed(3)} cm/px
        </span>
      </PanelSection>
      <PanelSection title={t("layout.underlay.trace")}>
        <div className="flex flex-col gap-2 text-[13px] text-ink2">
          <span className="flex justify-between">
            {t("layout.underlay.sensitivity")}
            <span className="font-mono text-xs text-ink">{Math.round(ui.trace.sensitivity * 100)}%</span>
          </span>
          <Slider
            label={t("layout.underlay.sensitivity")}
            min={0}
            max={1}
            step={0.05}
            value={ui.trace.sensitivity}
            onChange={(sensitivity) => ui.setTrace({ ...ui.trace, sensitivity })}
          />
        </div>
        <Switch
          label={t("layout.underlay.closeCorners")}
          checked={ui.trace.closeCorners}
          onChange={(closeCorners) => ui.setTrace({ ...ui.trace, closeCorners })}
        />
        <Switch
          label={t("layout.underlay.thicknessFromImage")}
          checked={ui.trace.thicknessFromImage}
          onChange={(thicknessFromImage) => ui.setTrace({ ...ui.trace, thicknessFromImage })}
        />
        <PanelNote>{image.missing ? t("layout.trace.otherDevice") : t("layout.underlay.note")}</PanelNote>
      </PanelSection>
      <PanelFooter>
        <Button variant="secondary" size="md" className="flex-1" onClick={ui.pickImage}>
          {t("layout.underlay.replace")}
        </Button>
        <Button
          variant="danger"
          size="md"
          icon="trash"
          className="flex-1"
          onClick={() => {
            edit({ ...plan, underlay: null });
            if (apartmentId) void db.underlays.delete(apartmentId);
          }}
        >
          {t("layout.underlay.remove")}
        </Button>
      </PanelFooter>
    </Panel>
  );
}
