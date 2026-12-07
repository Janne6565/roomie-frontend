import { useRef, useState } from "react";
import { cornerMap, dist, leftNormal, lerp, projectOnWall } from "@/domain/geometry";
import {
  deleteCorner,
  deleteOpening,
  deleteWall,
  mergeCorners,
  moveCorner,
  updateOpening,
  updateWall,
} from "@/domain/operations";
import { snapPoint } from "@/domain/snap";
import type { Point } from "@/domain/types";
import { bulgeHandle, hitLayout } from "../hitTest";
import type { ToolBehaviour, ToolContext } from "./context";

type Drag =
  | { kind: "corner"; id: string; moved: boolean; mergeInto: string | null }
  | { kind: "wall"; id: string; start: Point; a0: Point; b0: Point; moved: boolean }
  | { kind: "bulge"; id: string; moved: boolean }
  | { kind: "opening"; id: string; moved: boolean };

export type SelectHover = { kind: "corner" | "wall" | "opening"; id: string } | null;

export function useSelectTool(ctx: ToolContext): ToolBehaviour & { hover: SelectHover; dragging: boolean } {
  const drag = useRef<Drag | null>(null);
  const [hover, setHover] = useState<SelectHover>(null);
  const [dragging, setDragging] = useState(false);
  const { plan, tolerance } = ctx;

  const begin = (d: Drag) => {
    drag.current = d;
    setDragging(true);
  };
  const history = (d: Drag): "push" | "replace" => (d.moved ? "replace" : "push");

  const onDown = (e: { point: Point; alt: boolean }) => {
    const p = e.point;
    const sel = ctx.selection;
    if (sel?.kind === "wall") {
      const handle = bulgeHandle(plan, sel.id);
      if (handle && dist(handle, p) <= tolerance * 1.4) {
        if (e.alt) ctx.edit(updateWall(plan, sel.id, { bulge: 0 }));
        else begin({ kind: "bulge", id: sel.id, moved: false });
        return;
      }
    }
    const hit = hitLayout(plan, ctx.rooms, p, tolerance);
    if (!hit) {
      ctx.select(null);
      return;
    }
    if (hit.kind === "corner") {
      ctx.select({ kind: "corner", id: hit.id });
      begin({ kind: "corner", id: hit.id, moved: false, mergeInto: null });
    } else if (hit.kind === "opening") {
      ctx.select({ kind: "opening", id: hit.id });
      begin({ kind: "opening", id: hit.id, moved: false });
    } else if (hit.kind === "wall") {
      ctx.select({ kind: "wall", id: hit.id });
      const wall = plan.walls.find((w) => w.id === hit.id);
      const corners = cornerMap(plan);
      const a0 = wall && corners.get(wall.a);
      const b0 = wall && corners.get(wall.b);
      if (a0 && b0) begin({ kind: "wall", id: hit.id, start: p, a0, b0, moved: false });
    } else if (hit.kind === "room") {
      ctx.select({ kind: "room", x: hit.room.label.x, y: hit.room.label.y });
    }
  };

  const onMove = (e: { point: Point; shift: boolean }) => {
    const d = drag.current;
    if (!d) {
      const hit = hitLayout(plan, ctx.rooms, e.point, tolerance);
      setHover(hit && hit.kind !== "room" && hit.kind !== "item" ? { kind: hit.kind, id: hit.id } : null);
      return;
    }
    const corners = cornerMap(plan);
    if (d.kind === "corner") {
      const snapped = snapPoint(plan, e.point, {
        ...ctx.snapping,
        tolerance,
        excludeCorner: d.id,
        free: e.shift,
        angle: false,
      });
      d.mergeInto = snapped.kind === "corner" ? (snapped.cornerId ?? null) : null;
      ctx.edit(moveCorner(plan, d.id, snapped.point), history(d));
    } else if (d.kind === "wall") {
      const wall = plan.walls.find((w) => w.id === d.id);
      if (!wall) return;
      let dx = e.point.x - d.start.x;
      let dy = e.point.y - d.start.y;
      if (ctx.snapping.grid && !e.shift) {
        dx = Math.round(dx * 10) / 10;
        dy = Math.round(dy * 10) / 10;
      }
      const moved = moveCorner(moveCorner(plan, wall.a, { x: d.a0.x + dx, y: d.a0.y + dy }), wall.b, {
        x: d.b0.x + dx,
        y: d.b0.y + dy,
      });
      ctx.edit(moved, history(d));
    } else if (d.kind === "bulge") {
      const wall = plan.walls.find((w) => w.id === d.id);
      const a = wall && corners.get(wall.a);
      const b = wall && corners.get(wall.b);
      if (!wall || !a || !b) return;
      const n = leftNormal(a, b);
      const mid = lerp(a, b, 0.5);
      const chord = dist(a, b);
      let bulge = (e.point.x - mid.x) * n.x + (e.point.y - mid.y) * n.y;
      bulge = Math.max(-chord / 2, Math.min(chord / 2, bulge));
      if (Math.abs(bulge) < 0.04) bulge = 0;
      if (ctx.snapping.grid && !e.shift) bulge = Math.round(bulge * 20) / 20;
      ctx.edit(updateWall(plan, d.id, { bulge }), history(d));
    } else {
      const opening = plan.openings.find((o) => o.id === d.id);
      const wall = opening && plan.walls.find((w) => w.id === opening.wallId);
      const a = wall && corners.get(wall.a);
      const b = wall && corners.get(wall.b);
      if (!opening || !wall || !a || !b) return;
      const length = dist(a, b) || 1;
      const margin = Math.min(0.5, opening.width / 2 / length);
      const t = Math.max(margin, Math.min(1 - margin, projectOnWall(e.point, a, b, wall.bulge).t));
      ctx.edit(updateOpening(plan, d.id, { t }), history(d));
    }
    d.moved = true;
  };

  const onUp = () => {
    const d = drag.current;
    drag.current = null;
    setDragging(false);
    if (d?.kind === "corner" && d.mergeInto) {
      ctx.edit(mergeCorners(plan, d.id, d.mergeInto), "replace");
      ctx.select({ kind: "corner", id: d.mergeInto });
    }
  };

  const onKey = (e: KeyboardEvent): boolean => {
    const sel = ctx.selection;
    if ((e.key === "Delete" || e.key === "Backspace") && sel) {
      if (sel.kind === "wall") ctx.edit(deleteWall(plan, sel.id));
      else if (sel.kind === "corner") ctx.edit(deleteCorner(plan, sel.id));
      else if (sel.kind === "opening") ctx.edit(deleteOpening(plan, sel.id));
      else return false;
      ctx.select(null);
      return true;
    }
    if (e.key === "Escape" && sel) {
      ctx.select(null);
      return true;
    }
    return false;
  };

  const cursor = dragging ? "grabbing" : hover ? (hover.kind === "corner" ? "move" : "pointer") : "default";
  return {
    handlers: { onDown, onMove, onUp, onLeave: () => setHover(null), cursor },
    onKey,
    hover,
    dragging,
  };
}
