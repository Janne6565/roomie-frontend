import { useState } from "react";
import { snapPoint } from "@/domain/snap";
import type { Point } from "@/domain/types";
import type { ToolBehaviour, ToolContext } from "./context";

/** Drag to measure; the last measurement stays until the next drag or Esc. */
export function useMeasureTool(
  ctx: Pick<ToolContext, "plan" | "snapping" | "tolerance">,
): ToolBehaviour & { line: { a: Point; b: Point } | null } {
  const [line, setLine] = useState<{ a: Point; b: Point } | null>(null);
  const [active, setActive] = useState(false);
  const snap = (p: Point, free: boolean) =>
    snapPoint(ctx.plan, p, { ...ctx.snapping, grid: false, angle: false, tolerance: ctx.tolerance, free })
      .point;
  return {
    line,
    handlers: {
      cursor: "crosshair",
      onDown: (e) => {
        const p = snap(e.point, e.shift);
        setLine({ a: p, b: p });
        setActive(true);
      },
      onMove: (e) => active && line && setLine({ a: line.a, b: snap(e.point, e.shift) }),
      onUp: () => setActive(false),
    },
    onKey: (e) => {
      if (e.key === "Escape" && line) {
        setLine(null);
        return true;
      }
      return false;
    },
  };
}
