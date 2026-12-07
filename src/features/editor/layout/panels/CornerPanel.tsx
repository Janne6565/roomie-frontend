import { useTranslation } from "react-i18next";
import { Button } from "@/components/Button";
import { deleteCorner, moveCorner } from "@/domain/operations";
import { Panel, PanelFooter, PanelSection, PropertyNumber } from "../../shell/Panel";
import { unitField, usePlanEdit } from "./usePlanEdit";

export function CornerPanel({ cornerId }: { readonly cornerId: string }) {
  const { t } = useTranslation();
  const { plan, units, edit, select } = usePlanEdit();
  const corner = plan.corners.find((c) => c.id === cornerId);
  if (!corner) return null;
  const f = unitField(units);
  const walls = plan.walls.filter((w) => w.a === cornerId || w.b === cornerId).length;
  return (
    <Panel
      label={t("layout.panel.label")}
      title={t("layout.corner.title")}
      sub={t("layout.corner.walls", { count: walls })}
    >
      <PanelSection title={t("layout.corner.position")}>
        <PropertyNumber
          label="x"
          value={f.show(corner.x)}
          unit={f.unit}
          decimals={f.decimals}
          onCommit={(v) => edit(moveCorner(plan, cornerId, { x: f.read(v), y: corner.y }))}
        />
        <PropertyNumber
          label="y"
          value={f.show(corner.y)}
          unit={f.unit}
          decimals={f.decimals}
          onCommit={(v) => edit(moveCorner(plan, cornerId, { x: corner.x, y: f.read(v) }))}
        />
      </PanelSection>
      <PanelFooter>
        <Button
          variant="danger"
          size="md"
          icon="trash"
          className="flex-1"
          onClick={() => {
            edit(deleteCorner(plan, cornerId));
            select(null);
          }}
        >
          {t("layout.corner.delete")}
        </Button>
      </PanelFooter>
    </Panel>
  );
}
