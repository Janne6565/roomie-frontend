import { useLiveQuery } from "dexie-react-hooks";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/Button";
import { Icon } from "@/components/Icon";
import { Segmented } from "@/components/Segmented";
import { Switch } from "@/components/Switch";
import { arcOf, cornerMap, dist, wallLength } from "@/domain/geometry";
import { deleteOpening, deleteWall, setWallLength, splitWall, updateWall } from "@/domain/operations";
import { formatLength } from "@/lib/format";
import { db } from "@/local/db";
import { useAppSelector } from "@/store/hooks";
import { Panel, PanelFooter, PanelSection, PropertyNumber } from "../../shell/Panel";
import { unitField, usePlanEdit } from "./usePlanEdit";

export function WallPanel({ wallId }: { readonly wallId: string }) {
  const { t } = useTranslation();
  const { plan, units, edit, select } = usePlanEdit();
  const apartmentId = useAppSelector((s) => s.editor.apartmentId);
  const roomHeight =
    useLiveQuery(
      async () => (apartmentId ? (await db.apartments.get(apartmentId))?.roomHeight : 2.5),
      [apartmentId],
    ) ?? 2.5;
  const wall = plan.walls.find((w) => w.id === wallId);
  const corners = cornerMap(plan);
  const a = wall && corners.get(wall.a);
  const b = wall && corners.get(wall.b);
  if (!wall || !a || !b) return null;
  const f = unitField(units);
  const chord = dist(a, b);
  const arc = arcOf(a, b, wall.bulge);
  const openings = plan.openings.filter((o) => o.wallId === wallId);
  const update = (patch: Parameters<typeof updateWall>[2]) => edit(updateWall(plan, wallId, patch));

  const setRadius = (r: number) => {
    const radius = Math.max(chord / 2 + 0.001, r);
    const sagitta = radius - Math.sqrt(radius * radius - (chord * chord) / 4);
    update({ bulge: Math.sign(wall.bulge || 1) * sagitta });
  };

  return (
    <Panel
      label={t("layout.panel.label")}
      title={arc ? t("layout.wall.bay") : t("layout.wall.straight")}
      sub={formatLength(wallLength(a, b, wall.bulge), units)}
    >
      <PanelSection title={t("layout.wall.shape")}>
        <Segmented
          label={t("layout.wall.shape")}
          size="sm"
          value={arc ? "arc" : "straight"}
          onChange={(v) => update({ bulge: v === "arc" ? Math.min(chord / 4, 0.6) : 0 })}
          options={[
            { value: "straight", label: t("layout.wall.straightShort") },
            { value: "arc", label: t("layout.wall.arc") },
          ]}
        />
        <PropertyNumber
          label={arc ? t("layout.wall.chord") : t("layout.wall.length")}
          value={f.show(chord)}
          unit={f.unit}
          decimals={f.decimals}
          min={f.show(0.1)}
          onCommit={(v) => edit(setWallLength(plan, wallId, f.read(v)))}
        />
        {arc && (
          <>
            <PropertyNumber
              label={t("layout.wall.radius")}
              value={f.show(arc.r)}
              unit={f.unit}
              decimals={f.decimals}
              min={f.show(chord / 2)}
              onCommit={(v) => setRadius(f.read(v))}
            />
            <PropertyNumber
              label={t("layout.wall.sweep")}
              value={Math.abs((arc.sweep * 180) / Math.PI)}
              unit="°"
              decimals={0}
              onCommit={() => undefined}
              disabled
            />
          </>
        )}
      </PanelSection>
      <PanelSection title={t("layout.wall.build")}>
        <PropertyNumber
          label={t("layout.wall.thickness")}
          value={f.show(wall.thickness)}
          unit={f.unit}
          decimals={f.decimals}
          min={f.show(0.05)}
          max={f.show(1)}
          onCommit={(v) => update({ thickness: f.read(v) })}
        />
        <PropertyNumber
          label={t("layout.wall.height")}
          value={f.show(wall.height ?? roomHeight)}
          unit={f.unit}
          decimals={f.decimals}
          disabled={wall.height === null}
          min={f.show(0.1)}
          max={f.show(10)}
          onCommit={(v) => update({ height: f.read(v) })}
        />
        <Switch
          label={t("layout.wall.useRoomHeight")}
          checked={wall.height === null}
          onChange={(on) => update({ height: on ? null : roomHeight })}
        />
        <Switch
          label={t("layout.wall.exterior")}
          checked={wall.exterior}
          onChange={(exterior) => update({ exterior })}
        />
      </PanelSection>
      {openings.length > 0 && (
        <PanelSection title={t("layout.wall.openings")}>
          {openings.map((o) => (
            <div key={o.id} className="flex items-center gap-2.5 rounded-xl border border-line px-2.5 py-2">
              <Icon name={o.kind} size={18} className="text-ink2" />
              <button
                type="button"
                className="flex flex-1 flex-col text-left"
                onClick={() => select({ kind: "opening", id: o.id })}
              >
                <span className="text-[13px] font-semibold">{t(`layout.opening.${o.kind}`)}</span>
                <span className="font-mono text-[11px] text-muted">
                  {formatLength(o.width, units)} × {formatLength(o.height, units)}
                </span>
              </button>
              <button
                type="button"
                aria-label={t("common.delete")}
                className="text-muted hover:text-danger"
                onClick={() => edit(deleteOpening(plan, o.id))}
              >
                <Icon name="x" size={16} />
              </button>
            </div>
          ))}
        </PanelSection>
      )}
      <PanelFooter>
        <Button
          variant="secondary"
          size="md"
          className="flex-1"
          onClick={() => {
            const split = splitWall(plan, wallId, 0.5);
            if (split) {
              edit(split.plan);
              select({ kind: "corner", id: split.cornerId });
            }
          }}
        >
          {t("layout.wall.split")}
        </Button>
        <Button
          variant="danger"
          size="md"
          icon="trash"
          className="flex-1"
          onClick={() => {
            edit(deleteWall(plan, wallId));
            select(null);
          }}
        >
          {t("common.delete")}
        </Button>
      </PanelFooter>
    </Panel>
  );
}
