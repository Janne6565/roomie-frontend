import { useRef, useState } from "react";
import { genericItem } from "@/domain/catalogue";
import { normaliseRotation } from "@/domain/furnish";
import { dist, pointInPolygon, rotate } from "@/domain/geometry";
import { addItem, updateItem, updateRoom } from "@/domain/operations";
import type { Room } from "@/domain/rooms";
import type { Item, Plan, Point } from "@/domain/types";
import type { EditorState, Selection, View } from "@/store/editorSlice";
import type { CanvasHandlers, CanvasPointerEvent } from "../canvas/PlanCanvas";
import { hitItem } from "../layout/hitTest";
import { useFurnishUi } from "./furnishUi";
import { fitToBed, itemFor, settle } from "./placement";

export interface FurnishContext {
  readonly plan: Plan;
  readonly rooms: readonly Room[];
  readonly view: View;
  readonly selection: Selection | null;
  readonly placing: EditorState["placing"];
  readonly edit: (plan: Plan, history?: "push" | "replace") => void;
  readonly select: (selection: Selection | null) => void;
  readonly done: () => void;
  readonly itemName: (id: string) => string;
}

type Drag =
  | { kind: "move"; id: string; offset: Point; moved: boolean }
  | { kind: "resize"; id: string; edge: "width" | "depth"; origin: Item; moved: boolean }
  | { kind: "rotate"; id: string; moved: boolean }
  | { kind: "rug"; start: Point; end: Point };

const HANDLE_PX = 10;

/** Where the resize and rotate handles of a selected item sit, in plan metres. */
export function itemHandles(item: Item, view: View) {
  const gap = 22 / view.zoom;
  const at = (x: number, y: number) => rotate({ x: item.x + x, y: item.y + y }, item.rotation, item);
  return {
    width: at(item.width / 2, 0),
    depth: at(0, item.depth / 2),
    rotate: at(0, -item.depth / 2 - gap),
  };
}

export function useFurnishTools(ctx: FurnishContext, tool: EditorState["furnishTool"]) {
  const ui = useFurnishUi();
  const drag = useRef<Drag | null>(null);
  const [rug, setRug] = useState<{ start: Point; end: Point } | null>(null);
  const selectedId = ctx.selection?.kind === "item" ? ctx.selection.id : null;
  const selected = selectedId ? ctx.plan.items.find((i) => i.id === selectedId) : undefined;
  const tolerance = HANDLE_PX / ctx.view.zoom;

  const update = (id: string, patch: Partial<Item>, first: boolean) =>
    ctx.edit(updateItem(ctx.plan, id, patch), first ? "push" : "replace");

  const startOnItem = (e: CanvasPointerEvent): boolean => {
    if (selected && !selected.locked) {
      const h = itemHandles(selected, ctx.view);
      if (dist(e.point, h.rotate) < tolerance) {
        drag.current = { kind: "rotate", id: selected.id, moved: false };
        return true;
      }
      if (tool === "select" && dist(e.point, h.width) < tolerance) {
        drag.current = { kind: "resize", id: selected.id, edge: "width", origin: selected, moved: false };
        return true;
      }
      if (tool === "select" && dist(e.point, h.depth) < tolerance) {
        drag.current = { kind: "resize", id: selected.id, edge: "depth", origin: selected, moved: false };
        return true;
      }
    }
    const hit = hitItem(ctx.plan.items, e.point);
    if (!hit) return false;
    ctx.select({ kind: "item", id: hit.id });
    if (hit.locked) return true;
    drag.current =
      tool === "rotate"
        ? { kind: "rotate", id: hit.id, moved: false }
        : { kind: "move", id: hit.id, offset: { x: hit.x - e.point.x, y: hit.y - e.point.y }, moved: false };
    return true;
  };

  const onDown = (e: CanvasPointerEvent) => {
    if (e.button !== 0) return;
    if (tool === "place" && ctx.placing) {
      const item = itemFor(ctx.placing, e.point, ctx.itemName);
      if (!item) return;
      const sized = e.alt ? item : fitToBed(ctx.plan, item);
      const added = addItem(ctx.plan, settle(ctx.plan, sized, ui.snapToWalls, e.alt));
      ctx.edit(added.plan);
      ctx.select({ kind: "item", id: added.itemId });
      if (!e.shift) ctx.done();
      return;
    }
    if (tool === "floor") {
      const room = ctx.rooms.find((r) => pointInPolygon(e.point, r.polygon));
      if (room) {
        ctx.edit(updateRoom(ctx.plan, e.point, { floor: ui.floor }));
        ctx.select({ kind: "room", x: e.point.x, y: e.point.y });
      }
      return;
    }
    if (tool === "rug") {
      drag.current = { kind: "rug", start: e.point, end: e.point };
      setRug({ start: e.point, end: e.point });
      return;
    }
    if (!startOnItem(e)) {
      const room = ctx.rooms.find((r) => pointInPolygon(e.point, r.polygon));
      ctx.select(room ? { kind: "room", x: e.point.x, y: e.point.y } : null);
    }
  };

  const onMove = (e: CanvasPointerEvent) => {
    const d = drag.current;
    if (!d) return;
    if (d.kind === "rug") {
      d.end = e.point;
      setRug({ start: d.start, end: e.point });
      return;
    }
    const item = ctx.plan.items.find((i) => i.id === d.id);
    if (!item) return;
    if (d.kind === "move") {
      const next = settle(
        ctx.plan,
        { ...item, x: e.point.x + d.offset.x, y: e.point.y + d.offset.y },
        ui.snapToWalls,
        e.alt,
        d.id,
      );
      update(d.id, { x: next.x, y: next.y, rotation: next.rotation, elevation: next.elevation }, !d.moved);
    } else if (d.kind === "rotate") {
      const raw = (Math.atan2(e.point.y - item.y, e.point.x - item.x) * 180) / Math.PI + 90;
      const step = e.shift ? 1 : 15;
      update(d.id, { rotation: normaliseRotation(Math.round(raw / step) * step) }, !d.moved);
    } else {
      const local = rotate(e.point, -d.origin.rotation, d.origin);
      const g = d.origin.source === "generic" ? genericItem(d.origin.type) : undefined;
      if (d.edge === "width") {
        // Keep the left edge where it is and stretch to the right.
        const left = d.origin.x - d.origin.width / 2;
        const width =
          Math.round(Math.min(g?.maxWidth ?? 6, Math.max(g?.minWidth ?? 0.2, local.x - left)) * 100) / 100;
        const centre = rotate({ x: left + width / 2, y: d.origin.y }, d.origin.rotation, d.origin);
        update(d.id, { width, x: centre.x, y: centre.y }, !d.moved);
      } else {
        const back = d.origin.y - d.origin.depth / 2;
        const depth = Math.round(Math.min(6, Math.max(0.1, local.y - back)) * 100) / 100;
        const centre = rotate({ x: d.origin.x, y: back + depth / 2 }, d.origin.rotation, d.origin);
        update(d.id, { depth, x: centre.x, y: centre.y }, !d.moved);
      }
    }
    d.moved = true;
  };

  const onUp = () => {
    const d = drag.current;
    drag.current = null;
    if (d?.kind !== "rug") return;
    setRug(null);
    const width = Math.abs(d.end.x - d.start.x);
    const depth = Math.abs(d.end.y - d.start.y);
    if (width < 0.3 || depth < 0.3) return;
    const base = itemFor(
      { source: "generic", id: "rug" },
      { x: (d.start.x + d.end.x) / 2, y: (d.start.y + d.end.y) / 2 },
      ctx.itemName,
    );
    if (!base) return;
    const cm = (v: number) => Math.round(v * 100) / 100;
    const added = addItem(ctx.plan, {
      ...base,
      x: cm(base.x),
      y: cm(base.y),
      width: cm(width),
      depth: cm(depth),
    });
    ctx.edit(added.plan);
    ctx.select({ kind: "item", id: added.itemId });
  };

  const cursor =
    tool === "place"
      ? ctx.placing
        ? "copy"
        : "default"
      : tool === "rotate"
        ? "grab"
        : tool === "floor"
          ? "cell"
          : tool === "rug"
            ? "crosshair"
            : "default";
  const handlers: CanvasHandlers = { cursor, onDown, onMove, onUp };
  return { handlers, rug, selected };
}
