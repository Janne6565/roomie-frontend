import { useEffect, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { overlapsOf } from "@/domain/furnish";
import { deleteItem, duplicateItem, updateItem } from "@/domain/operations";
import { detectRooms } from "@/domain/rooms";
import type { Plan } from "@/domain/types";
import {
  type FurnishTool,
  furnishToolChosen,
  placingArmed,
  planEdited,
  pointerMoved,
  type Selection,
  selected,
  type View,
} from "@/store/editorSlice";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { toastShown } from "@/store/uiSlice";
import type { CanvasPointerEvent } from "../canvas/PlanCanvas";
import { useMeasureTool } from "../layout/tools/useMeasureTool";
import { useUnderlayImage } from "../layout/useUnderlayImage";
import { isTyping } from "../shell/keyboard";
import { FurnishOverlay } from "./FurnishOverlay";
import { FurnishWorld } from "./FurnishWorld";
import { useFurnishUi } from "./furnishUi";
import { FURNISH_SHORTCUTS } from "./tools";
import { useFurnishTools } from "./useFurnishTools";

export function useFurnishMode() {
  const { t } = useTranslation();
  const dispatch = useAppDispatch();
  const ui = useFurnishUi();
  const editor = useAppSelector((s) => s.editor);
  const { plan, view, selection, placing, units, pointer, snapping } = editor;
  const tool = editor.furnishTool;
  const rooms = useMemo(() => detectRooms(plan), [plan]);
  const image = useUnderlayImage(ui.showImage ? editor.apartmentId : null, { trace: false });
  const edit = (next: Plan, history: "push" | "replace" = "push") =>
    dispatch(planEdited({ plan: next, history }));
  const select = (next: Selection | null) => dispatch(selected(next));

  const tools = useFurnishTools(
    {
      plan,
      rooms,
      view,
      selection,
      placing,
      edit,
      select,
      done: () => dispatch(placingArmed(null)),
      itemName: (id) => t(`catalogue.item.${id}` as "catalogue.item.sofa"),
    },
    tool,
  );
  const measure = useMeasureTool({ plan, snapping, tolerance: 9 / view.zoom });
  const active = tool === "measure" ? measure.handlers : tools.handlers;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (isTyping(e) || e.metaKey || e.ctrlKey || e.altKey) return;
      if (tool === "measure" && measure.onKey?.(e)) return;
      const item = selection?.kind === "item" ? plan.items.find((i) => i.id === selection.id) : undefined;
      if ((e.key === "Delete" || e.key === "Backspace") && item) {
        e.preventDefault();
        dispatch(planEdited({ plan: deleteItem(plan, item.id) }));
        dispatch(selected(null));
        dispatch(
          toastShown({ kind: "info", message: "deleted", values: { name: item.name }, action: "undo" }),
        );
        return;
      }
      // With Shift held, e.key is the capital letter, so compare lower-cased.
      if (e.key.toLowerCase() === "h" && e.shiftKey && item && !item.locked) {
        e.preventDefault();
        dispatch(planEdited({ plan: updateItem(plan, item.id, { mirrored: !item.mirrored }) }));
        return;
      }
      if (e.key.toLowerCase() === "d" && e.shiftKey && item) {
        const copy = duplicateItem(plan, item.id);
        dispatch(planEdited({ plan: copy.plan }));
        if (copy.itemId) dispatch(selected({ kind: "item", id: copy.itemId }));
        return;
      }
      if (e.key === "Escape") {
        if (placing) dispatch(placingArmed(null));
        else dispatch(selected(null));
        return;
      }
      if (e.key.startsWith("Arrow") && item && !item.locked) {
        e.preventDefault();
        const step = e.shiftKey ? 0.1 : 0.01;
        const dx = e.key === "ArrowLeft" ? -step : e.key === "ArrowRight" ? step : 0;
        const dy = e.key === "ArrowUp" ? -step : e.key === "ArrowDown" ? step : 0;
        const moved = plan.items.map((i) =>
          i.id === item.id
            ? { ...i, x: Math.round((i.x + dx) * 100) / 100, y: Math.round((i.y + dy) * 100) / 100 }
            : i,
        );
        dispatch(planEdited({ plan: { ...plan, items: moved } }));
        return;
      }
      const next = FURNISH_SHORTCUTS[e.key.toLowerCase()];
      if (next) {
        e.preventDefault();
        dispatch(furnishToolChosen(next));
      }
    };
    globalThis.addEventListener("keydown", onKey);
    return () => globalThis.removeEventListener("keydown", onKey);
  });

  const handlers = {
    ...active,
    onMove: (e: CanvasPointerEvent) => {
      dispatch(pointerMoved(e.point));
      active.onMove?.(e);
    },
    onLeave: () => dispatch(pointerMoved(null)),
  };

  const overlaps = tools.selected ? overlapsOf(plan, tools.selected.id) : [];
  const world = (
    <FurnishWorld
      plan={plan}
      rooms={rooms}
      selected={tools.selected ?? null}
      placing={tool === "place" ? placing : null}
      pointer={pointer}
      rug={tools.rug}
      clearance={ui.clearance}
      snapToWalls={ui.snapToWalls}
      imageUrl={ui.showImage ? image.url : null}
    />
  );
  const overlay = (v: View) => (
    <FurnishOverlay
      view={v}
      rooms={rooms}
      selected={tools.selected ?? null}
      units={units}
      measure={tool === "measure" ? measure.line : null}
      overlapIds={overlaps.map((o) => o.otherId)}
      plan={plan}
    />
  );

  const info = tools.selected
    ? overlaps.length > 0
      ? t("furnish.selectedOverlap", { name: tools.selected.name, count: overlaps.length })
      : t("furnish.selected", { name: tools.selected.name })
    : placing
      ? t("furnish.placingHint")
      : t("furnish.summary", { count: plan.items.length });

  return {
    tool,
    chooseTool: (next: FurnishTool) => dispatch(furnishToolChosen(next)),
    handlers,
    world,
    overlay,
    info,
  };
}
