import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { Icon } from "@/components/Icon";
import { FLOOR_MATERIALS } from "@/domain/catalogue";
import { pointInPolygon } from "@/domain/geometry";
import { updateRoom } from "@/domain/operations";
import { detectRooms } from "@/domain/rooms";
import { cn } from "@/lib/utils";
import { placingArmed, planEdited } from "@/store/editorSlice";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { useFurnishUi } from "../furnishUi";

/** Floor chips for the current room, the placing hint and IKEA download progress. */
export function FurnishHud() {
  return (
    <>
      <FloorChips />
      <PlacingHint />
      <ImportProgress />
    </>
  );
}

function FloorChips() {
  const { t } = useTranslation();
  const dispatch = useAppDispatch();
  const ui = useFurnishUi();
  const plan = useAppSelector((s) => s.editor.plan);
  const selection = useAppSelector((s) => s.editor.selection);
  const rooms = useMemo(() => detectRooms(plan), [plan]);
  const at =
    selection?.kind === "room"
      ? selection
      : selection?.kind === "item"
        ? plan.items.find((i) => i.id === selection.id)
        : undefined;
  const room = at ? rooms.find((r) => pointInPolygon(at, r.polygon)) : undefined;
  const current = room?.floor ?? ui.floor;
  if (rooms.length === 0) return null;
  return (
    <div className="absolute top-3.5 left-4 flex items-center gap-2 rounded-[14px] bg-surface py-[5px] pr-1.5 pl-3 text-[13px] whitespace-nowrap shadow-card">
      <Icon name="parquet" size={17} />
      <span className="text-muted">
        {room ? t("furnish.floorOf", { room: room.name }) : t("furnish.floorTool")}
      </span>
      {FLOOR_MATERIALS.map((m) => (
        <button
          key={m.id}
          type="button"
          aria-label={t(`floor.${m.id}`)}
          aria-pressed={current === m.id}
          onClick={() => {
            ui.setFloor(m.id);
            if (room && at)
              dispatch(planEdited({ plan: updateRoom(plan, { x: at.x, y: at.y }, { floor: m.id }) }));
          }}
          className={cn(
            "size-7 rounded-lg",
            current === m.id ? "border-2 border-accent" : "border border-line2",
          )}
          style={{ background: m.hex }}
        />
      ))}
      <span className="px-1.5 font-semibold max-lg:hidden">{t(`floor.${current}`)}</span>
    </div>
  );
}

function PlacingHint() {
  const { t } = useTranslation();
  const dispatch = useAppDispatch();
  const placing = useAppSelector((s) => s.editor.placing);
  const tool = useAppSelector((s) => s.editor.furnishTool);
  if (!placing || tool !== "place") return null;
  return (
    <div className="absolute bottom-4 left-1/2 flex -translate-x-1/2 items-center gap-3 rounded-xl bg-surface px-3.5 py-2 text-xs whitespace-nowrap text-muted shadow-card">
      <span>
        <b className="text-ink">{t("layout.keys.click")}</b> {t("furnish.keys.place")}
      </span>
      <span>
        <b className="text-ink">Shift</b> {t("furnish.keys.keep")}
      </span>
      <span>
        <b className="text-ink">Alt</b> {t("furnish.keys.free")}
      </span>
      <button
        type="button"
        className="font-semibold text-ink2 hover:text-ink"
        onClick={() => dispatch(placingArmed(null))}
      >
        {t("common.cancel")}
      </button>
    </div>
  );
}

function ImportProgress() {
  const { t } = useTranslation();
  const { ikea } = useFurnishUi();
  const active = ikea.active;
  if (!active) return null;
  const mb = (b: number) => (b / 1024 / 1024).toFixed(1);
  const percent = active.total ? Math.round((active.loaded / active.total) * 100) : 8;
  return (
    <div
      role="status"
      className="absolute bottom-[18px] left-1/2 flex -translate-x-1/2 items-center gap-3.5 rounded-2xl bg-ink py-3 pr-3.5 pl-4 text-[13px] whitespace-nowrap text-surface shadow-pop"
    >
      <Icon name="refresh" size={18} className="animate-spin" />
      <span className="flex min-w-[240px] flex-col gap-[5px]">
        <span>
          <b>{t("furnish.importing", { name: active.name })}</b> ·{" "}
          {active.total
            ? t("furnish.downloading", { loaded: mb(active.loaded), total: mb(active.total) })
            : t("furnish.preparing")}
        </span>
        <span className="block h-1 rounded bg-white/20">
          <span className="block h-full rounded bg-accent" style={{ width: `${percent}%` }} />
        </span>
      </span>
      <span className="opacity-70 max-lg:hidden">{t("furnish.keepWorking")}</span>
      <button
        type="button"
        onClick={ikea.cancel}
        className="h-[30px] rounded-lg border border-white/30 px-2.5 text-xs font-semibold"
      >
        {t("common.cancel")}
      </button>
    </div>
  );
}
