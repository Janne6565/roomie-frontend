import { useTranslation } from "react-i18next";
import { Button } from "@/components/Button";
import { Icon } from "@/components/Icon";
import { NumberField } from "@/components/NumberField";
import { cornerMap, wallLength } from "@/domain/geometry";
import { updateRoom, updateWall } from "@/domain/operations";
import { formatArea } from "@/lib/format";
import { cn } from "@/lib/utils";
import { areaTargetChanged, planEdited } from "@/store/editorSlice";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { toastShown } from "@/store/uiSlice";
import { Panel, PanelFooter, PanelNote, PanelSection } from "../../shell/Panel";
import { CountedSharePicker } from "../panels/CountedSharePicker";
import { unitField } from "../panels/usePlanEdit";
import { useAreaSolution } from "./useAreaSolution";

export function AreaPanel() {
  const { t } = useTranslation();
  const dispatch = useAppDispatch();
  const units = useAppSelector((s) => s.editor.units);
  const { plan, rooms, sketched, target, solution } = useAreaSolution();
  const f = unitField(units);
  const corners = cornerMap(plan);
  const edit = (next: typeof plan) => dispatch(planEdited({ plan: next }));
  return (
    <Panel label={t("layout.panel.label")} title={t("layout.area.title")} sub={t("layout.area.panelSub")}>
      <PanelSection title={t("layout.area.total")}>
        <NumberField
          label={t("layout.area.total")}
          value={target ?? Math.round(sketched * 10) / 10}
          unit="m²"
          decimals={1}
          min={1}
          max={2000}
          onCommit={(v) => dispatch(areaTargetChanged(v))}
          className="[&>label]:sr-only"
        />
        {rooms.map((r) => (
          <div key={r.key} className="flex items-center gap-2 text-[13px] text-ink2">
            <span className="min-w-0 flex-1 truncate">{r.name}</span>
            <CountedSharePicker
              compact
              label={t("layout.area.countsFor", { name: r.name })}
              value={r.share}
              onChange={(share) => edit(updateRoom(plan, r.label, { countedShare: share }))}
            />
            <span className="w-16 text-right font-mono text-xs text-muted">
              {formatArea(r.area * r.share * (solution ? solution.scale ** 2 : 1))}
            </span>
          </div>
        ))}
        <PanelNote>{t("layout.area.sharesNote")}</PanelNote>
      </PanelSection>
      <PanelSection title={t("layout.area.lengths")}>
        {plan.walls.map((w, i) => {
          const a = corners.get(w.a);
          const b = corners.get(w.b);
          if (!a || !b) return null;
          const locked = w.lockedLength !== null;
          return (
            <div key={w.id} className="flex items-center gap-2 text-[13px] text-ink2">
              <button
                type="button"
                aria-pressed={locked}
                aria-label={locked ? t("layout.area.unlock") : t("layout.area.lock")}
                onClick={() =>
                  edit(
                    updateWall(plan, w.id, {
                      lockedLength: locked ? null : Math.round(wallLength(a, b, w.bulge) * 100) / 100,
                    }),
                  )
                }
                className={cn(
                  "flex size-8 items-center justify-center rounded-lg",
                  locked ? "bg-accent-soft text-accent-ink" : "text-muted hover:bg-sunken",
                )}
              >
                <Icon name={locked ? "lock" : "unlock"} size={15} />
              </button>
              <span className="flex-1">{t("layout.area.wall", { n: i + 1 })}</span>
              <NumberField
                label={t("layout.area.wall", { n: i + 1 })}
                value={f.show(w.lockedLength ?? wallLength(a, b, w.bulge))}
                unit={f.unit}
                decimals={f.decimals}
                min={f.show(0.1)}
                disabled={!locked}
                compact
                onCommit={(v) => edit(updateWall(plan, w.id, { lockedLength: f.read(v) }))}
                className="w-28 [&>label]:sr-only"
              />
            </div>
          );
        })}
        <PanelNote>
          {solution
            ? t(solution.exact ? "layout.area.noteExact" : "layout.area.noteClosest", {
                scale: solution.scale.toFixed(2),
                count: solution.adjustedWalls,
              })
            : t("layout.area.noteIdle")}
        </PanelNote>
      </PanelSection>
      <PanelFooter>
        <Button
          variant="secondary"
          size="md"
          className="flex-1"
          onClick={() => dispatch(areaTargetChanged(null))}
        >
          {t("common.reset")}
        </Button>
        <Button
          size="md"
          className="flex-1"
          disabled={!solution}
          onClick={() => {
            if (!solution) return;
            dispatch(planEdited({ plan: solution.plan }));
            dispatch(
              toastShown({
                kind: "success",
                message: "areaApplied",
                values: { area: formatArea(solution.area) },
                action: "undo",
              }),
            );
            dispatch(areaTargetChanged(null));
          }}
        >
          {t("layout.area.apply")}
        </Button>
      </PanelFooter>
    </Panel>
  );
}
