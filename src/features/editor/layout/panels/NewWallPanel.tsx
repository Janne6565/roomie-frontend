import { useTranslation } from "react-i18next";
import { Segmented } from "@/components/Segmented";
import { Switch } from "@/components/Switch";
import { newWallThicknessChanged, snappingChanged } from "@/store/editorSlice";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { Panel, PanelNote, PanelSection } from "../../shell/Panel";

const THICKNESSES = ["0.12", "0.18", "0.24"] as const;

/** Settings for walls about to be drawn. */
export function NewWallPanel() {
  const { t } = useTranslation();
  const dispatch = useAppDispatch();
  const thickness = useAppSelector((s) => s.editor.newWallThickness);
  const snapping = useAppSelector((s) => s.editor.snapping);
  const tool = useAppSelector((s) => s.editor.layoutTool);
  const value = THICKNESSES.find((v) => Number(v) === thickness) ?? "0.12";
  return (
    <Panel
      label={t("layout.panel.label")}
      title={tool === "room" ? t("layout.newWall.roomTitle") : t("layout.newWall.title")}
      sub={t("layout.newWall.sub")}
    >
      <PanelSection title={t("layout.wall.thickness")}>
        <Segmented
          label={t("layout.wall.thickness")}
          size="sm"
          mono
          value={value}
          onChange={(v) => dispatch(newWallThicknessChanged(Number(v)))}
          options={THICKNESSES.map((v) => ({ value: v, label: `${Math.round(Number(v) * 100)} cm` }))}
        />
        <PanelNote>{t("layout.newWall.thicknessHint")}</PanelNote>
      </PanelSection>
      <PanelSection title={t("layout.snap.title")}>
        <Switch
          label={t("layout.snap.grid")}
          checked={snapping.grid}
          onChange={(grid) => dispatch(snappingChanged({ grid }))}
        />
        <Switch
          label="15° · 45° · 90°"
          checked={snapping.angle}
          onChange={(angle) => dispatch(snappingChanged({ angle }))}
        />
        <Switch
          label={t("layout.snap.ends")}
          checked={snapping.ends}
          onChange={(ends) => dispatch(snappingChanged({ ends }))}
        />
        <Switch
          label={t("layout.snap.faces")}
          checked={snapping.faces}
          onChange={(faces) => dispatch(snappingChanged({ faces }))}
        />
      </PanelSection>
    </Panel>
  );
}
