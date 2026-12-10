import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { detectRooms, totalArea } from "@/domain/rooms";
import { formatArea } from "@/lib/format";
import { Panel, PanelNote, PanelSection } from "../../shell/Panel";
import { usePlanEdit } from "./usePlanEdit";

/** Nothing selected: the apartment at a glance. */
export function PlanPanel() {
  const { t } = useTranslation();
  const { plan, select } = usePlanEdit();
  const rooms = useMemo(() => detectRooms(plan), [plan]);
  return (
    <Panel label={t("layout.panel.label")} title={t("layout.plan.title")} sub={formatArea(totalArea(rooms))}>
      <PanelSection title={t("layout.plan.rooms")}>
        {rooms.length === 0 ? (
          <PanelNote>{t("layout.plan.noRooms")}</PanelNote>
        ) : (
          rooms.map((r) => (
            <button
              key={r.key}
              type="button"
              onClick={() => select({ kind: "room", x: r.label.x, y: r.label.y })}
              className="flex items-center justify-between rounded-lg px-1 py-1 text-[13px] text-ink2 hover:bg-sunken"
            >
              {r.name}
              <span className="font-mono text-xs text-muted">
                {formatArea(r.area)}
                {r.share < 1 && ` · ${Math.round(r.share * 100)} %`}
              </span>
            </button>
          ))
        )}
      </PanelSection>
      <PanelSection>
        <PanelNote>{t("layout.plan.hint")}</PanelNote>
      </PanelSection>
    </Panel>
  );
}
