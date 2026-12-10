import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { FormField } from "@/components/FormField";
import { FLOOR_MATERIALS } from "@/domain/catalogue";
import { pointInPolygon } from "@/domain/geometry";
import { updateRoom } from "@/domain/operations";
import { detectRooms } from "@/domain/rooms";
import type { Point } from "@/domain/types";
import { formatArea } from "@/lib/format";
import { cn } from "@/lib/utils";
import { Panel, PanelNote, PanelSection } from "../../shell/Panel";
import { CountedSharePicker } from "./CountedSharePicker";
import { usePlanEdit } from "./usePlanEdit";

export function RoomPanel({ at }: { readonly at: Point }) {
  const { t } = useTranslation();
  const { plan, edit } = usePlanEdit();
  const room = useMemo(() => detectRooms(plan).find((r) => pointInPolygon(at, r.polygon)), [plan, at]);
  const [name, setName] = useState(room?.name ?? "");
  useEffect(() => setName(room?.name ?? ""), [room?.name]);
  if (!room) return null;
  const commit = () => {
    const trimmed = name.trim();
    if (trimmed && trimmed !== room.name) edit(updateRoom(plan, at, { name: trimmed }));
  };
  return (
    <Panel
      label={t("layout.panel.label")}
      title={room.name}
      sub={
        room.share < 1
          ? t("layout.room.countsAs", {
              area: formatArea(room.area),
              counted: formatArea(room.area * room.share),
            })
          : formatArea(room.area)
      }
    >
      <PanelSection title={t("layout.room.name")}>
        <FormField
          label={t("layout.room.name")}
          value={name}
          onChange={(e) => setName(e.target.value)}
          onBlur={commit}
          onKeyDown={(e) => e.key === "Enter" && commit()}
        />
      </PanelSection>
      <PanelSection title={t("layout.room.counts")}>
        <CountedSharePicker
          label={t("layout.room.counts")}
          value={room.share}
          onChange={(share) => edit(updateRoom(plan, at, { countedShare: share }))}
        />
        <PanelNote>{t("layout.room.countsNote")}</PanelNote>
      </PanelSection>
      <PanelSection title={t("layout.room.floor")}>
        <div className="grid grid-cols-3 gap-2">
          {FLOOR_MATERIALS.map((m) => (
            <button
              key={m.id}
              type="button"
              aria-pressed={room.floor === m.id}
              onClick={() => edit(updateRoom(plan, at, { floor: m.id }))}
              className={cn(
                "flex flex-col items-center gap-1 rounded-xl p-1.5 text-[11px]",
                room.floor === m.id ? "bg-accent-soft font-semibold text-accent-ink" : "hover:bg-sunken",
              )}
            >
              <span
                className="h-9 w-full rounded-lg shadow-[inset_0_0_0_1px_rgba(0,0,0,.08)]"
                style={{ background: m.hex }}
              />
              {t(`floor.${m.id}`)}
            </button>
          ))}
        </div>
      </PanelSection>
    </Panel>
  );
}
