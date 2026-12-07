import { useRef } from "react";
import type { Point, Underlay } from "@/domain/types";
import { useLayoutUi } from "../layoutUi";
import type { ToolBehaviour, ToolContext } from "./context";

/** Drag the image into place, or pick two points on it to set the scale. */
export function useImageTool(ctx: ToolContext): ToolBehaviour {
  const ui = useLayoutUi();
  const drag = useRef<{ start: Point; origin: Underlay; moved: boolean } | null>(null);
  const underlay = ctx.plan.underlay;
  return {
    handlers: {
      cursor: ui.scale.picking ? "crosshair" : underlay && !underlay.locked ? "move" : "default",
      onDown: (e) => {
        if (!underlay) return;
        if (ui.scale.picking) {
          if (!ui.scale.a || ui.scale.b) ui.setScale({ picking: true, a: e.point, b: null });
          else ui.setScale({ picking: false, a: ui.scale.a, b: e.point });
          return;
        }
        if (!underlay.locked) drag.current = { start: e.point, origin: underlay, moved: false };
      },
      onMove: (e) => {
        const d = drag.current;
        if (!d) return;
        const moved = {
          ...d.origin,
          x: d.origin.x + e.point.x - d.start.x,
          y: d.origin.y + e.point.y - d.start.y,
        };
        ctx.edit({ ...ctx.plan, underlay: moved }, d.moved ? "replace" : "push");
        d.moved = true;
      },
      onUp: () => {
        drag.current = null;
      },
    },
    onKey: (e) => {
      if (e.key === "Escape" && ui.scale.picking) {
        ui.setScale({ picking: false, a: null, b: null });
        return true;
      }
      return false;
    },
  };
}
