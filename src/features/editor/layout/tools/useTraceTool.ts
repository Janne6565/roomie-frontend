import { dist, rotate } from "@/domain/geometry";
import { traceLineAt } from "@/domain/lineTracer";
import { addWall, cornerAt } from "@/domain/operations";
import type { Point, Underlay } from "@/domain/types";
import { formatLength } from "@/lib/format";
import { useAppDispatch } from "@/store/hooks";
import { toastShown } from "@/store/uiSlice";
import { useLayoutUi } from "../layoutUi";
import type { UnderlayImage } from "../useUnderlayImage";
import type { ToolBehaviour, ToolContext } from "./context";

const toPixel = (u: Underlay, p: Point): Point => {
  const local = rotate({ x: p.x - u.x, y: p.y - u.y }, -u.rotation);
  return { x: local.x / u.metresPerPixel, y: local.y / u.metresPerPixel };
};
const toPlanPoint = (u: Underlay, px: Point): Point => {
  const local = rotate({ x: px.x * u.metresPerPixel, y: px.y * u.metresPerPixel }, u.rotation);
  return { x: u.x + local.x, y: u.y + local.y };
};

/** Click on a line of the floor plan image and it becomes a wall, ends joined to their neighbours. */
export function useTraceTool(ctx: ToolContext, image: UnderlayImage): ToolBehaviour {
  const dispatch = useAppDispatch();
  const ui = useLayoutUi();
  const underlay = ctx.plan.underlay;
  return {
    handlers: {
      cursor: underlay && image.luma ? "crosshair" : "not-allowed",
      onDown: (e) => {
        if (!underlay || !image.luma) return;
        const px = toPixel(underlay, e.point);
        const scale = image.traceScale;
        const line = traceLineAt(image.luma, { x: px.x * scale, y: px.y * scale }, ui.trace.sensitivity);
        if (!line) {
          dispatch(toastShown({ kind: "info", message: "traceMissed" }));
          return;
        }
        const a = toPlanPoint(underlay, { x: line.a.x / scale, y: line.a.y / scale });
        const b = toPlanPoint(underlay, { x: line.b.x / scale, y: line.b.y / scale });
        const measured = (line.thickness / scale) * underlay.metresPerPixel;
        const thickness = ui.trace.thicknessFromImage
          ? Math.min(0.5, Math.max(0.08, Math.round(measured * 100) / 100))
          : ctx.thickness;
        const join = ui.trace.closeCorners ? Math.max(0.3, thickness * 1.5) : 0.03;
        const first = cornerAt(ctx.plan, a, join);
        const second = cornerAt(first.plan, b, join);
        const added = addWall(second.plan, first.cornerId, second.cornerId, thickness);
        if (!added.wallId) return;
        ctx.edit(added.plan);
        ctx.select({ kind: "wall", id: added.wallId });
        ui.setTrace({ ...ui.trace, traced: ui.trace.traced + 1 });
        dispatch(
          toastShown({
            kind: "success",
            message: "traced",
            values: { length: formatLength(dist(a, b), ctx.units) },
            action: "undo",
          }),
        );
      },
    },
  };
}
