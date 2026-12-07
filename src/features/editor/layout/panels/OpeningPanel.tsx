import { useTranslation } from "react-i18next";
import { Button } from "@/components/Button";
import { Segmented } from "@/components/Segmented";
import { cornerMap, dist } from "@/domain/geometry";
import { deleteOpening, OPENING_DEFAULTS, updateOpening } from "@/domain/operations";
import type { OpeningKind } from "@/domain/types";
import { Panel, PanelFooter, PanelSection, PropertyNumber } from "../../shell/Panel";
import { unitField, usePlanEdit } from "./usePlanEdit";

export function OpeningPanel({ openingId }: { readonly openingId: string }) {
  const { t } = useTranslation();
  const { plan, units, edit, select } = usePlanEdit();
  const opening = plan.openings.find((o) => o.id === openingId);
  const wall = opening && plan.walls.find((w) => w.id === opening.wallId);
  const corners = cornerMap(plan);
  const a = wall && corners.get(wall.a);
  const b = wall && corners.get(wall.b);
  if (!opening || !wall || !a || !b) return null;
  const f = unitField(units);
  const length = dist(a, b);
  const update = (patch: Parameters<typeof updateOpening>[2]) => edit(updateOpening(plan, openingId, patch));
  const fromA = opening.t * length - opening.width / 2;
  return (
    <Panel
      label={t("layout.panel.label")}
      title={t(`layout.opening.${opening.kind}`)}
      sub={t("layout.opening.sub")}
    >
      <PanelSection title={t("layout.opening.type")}>
        <Segmented
          label={t("layout.opening.type")}
          size="sm"
          value={opening.kind}
          onChange={(kind: OpeningKind) => update({ kind, ...OPENING_DEFAULTS[kind], width: opening.width })}
          options={(["door", "window", "opening"] as const).map((k) => ({
            value: k,
            label: t(`layout.opening.${k}`),
          }))}
        />
      </PanelSection>
      <PanelSection title={t("layout.opening.size")}>
        <PropertyNumber
          label={t("layout.opening.width")}
          value={f.show(opening.width)}
          unit={f.unit}
          decimals={f.decimals}
          min={f.show(0.3)}
          max={f.show(length - 0.05)}
          onCommit={(v) => update({ width: f.read(v) })}
        />
        <PropertyNumber
          label={t("layout.opening.height")}
          value={f.show(opening.height)}
          unit={f.unit}
          decimals={f.decimals}
          min={f.show(0.2)}
          onCommit={(v) => update({ height: f.read(v) })}
        />
        {opening.kind === "window" && (
          <PropertyNumber
            label={t("layout.opening.sill")}
            value={f.show(opening.sill)}
            unit={f.unit}
            decimals={f.decimals}
            min={0}
            onCommit={(v) => update({ sill: f.read(v) })}
          />
        )}
        <PropertyNumber
          label={t("layout.opening.fromCorner")}
          value={f.show(fromA)}
          unit={f.unit}
          decimals={f.decimals}
          min={0}
          max={f.show(length - opening.width)}
          onCommit={(v) => update({ t: (f.read(v) + opening.width / 2) / length })}
        />
      </PanelSection>
      {opening.kind === "door" && (
        <PanelSection title={t("layout.opening.swing")}>
          <Segmented
            label={t("layout.opening.hinge")}
            size="sm"
            value={opening.hinge}
            onChange={(hinge) => update({ hinge })}
            options={[
              { value: "a", label: t("layout.opening.hingeA") },
              { value: "b", label: t("layout.opening.hingeB") },
            ]}
          />
          <Segmented
            label={t("layout.opening.swing")}
            size="sm"
            value={opening.swing}
            onChange={(swing) => update({ swing })}
            options={[
              { value: "left", label: t("layout.opening.swingIn") },
              { value: "right", label: t("layout.opening.swingOut") },
            ]}
          />
        </PanelSection>
      )}
      <PanelFooter>
        <Button
          variant="danger"
          size="md"
          icon="trash"
          className="flex-1"
          onClick={() => {
            edit(deleteOpening(plan, openingId));
            select(null);
          }}
        >
          {t("common.delete")}
        </Button>
      </PanelFooter>
    </Panel>
  );
}
