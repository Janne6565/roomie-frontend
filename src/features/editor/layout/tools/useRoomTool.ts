import { useState } from "react";
import { addRoomRectangle } from "@/domain/operations";
import { snapPoint } from "@/domain/snap";
import type { Point } from "@/domain/types";
import type { ToolBehaviour, ToolContext } from "./context";

/** Drag a rectangle; it becomes four walls that join whatever they touch. */
export function useRoomTool(ctx: ToolContext): ToolBehaviour & { rect: { a: Point; b: Point } | null } {
  const [rect, setRect] = useState<{ a: Point; b: Point } | null>(null);
  const snap = (p: Point, free: boolean) =>
    snapPoint(ctx.plan, p, { ...ctx.snapping, angle: false, tolerance: ctx.tolerance, free }).point;
  return {
    rect,
    handlers: {
      cursor: "crosshair",
      onDown: (e) => {
        const p = snap(e.point, e.shift);
        setRect({ a: p, b: p });
      },
      onMove: (e) => rect && setRect({ a: rect.a, b: snap(e.point, e.shift) }),
      onUp: () => {
        if (rect) ctx.edit(addRoomRectangle(ctx.plan, rect.a, rect.b, ctx.thickness, ctx.tolerance));
        setRect(null);
      },
    },
    onKey: (e) => {
      if (e.key === "Escape" && rect) {
        setRect(null);
        return true;
      }
      return false;
    },
  };
}
