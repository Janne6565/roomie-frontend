import { arcOf, cornerMap, pointOnWall, tangentOnWall, wallLength, wallPolyline } from "@/domain/geometry";
import type { Plan, Point } from "@/domain/types";
import { formatLength } from "@/lib/format";
import type { Selection, View } from "@/store/editorSlice";
import { readableAngle } from "../canvas/layers/Labels";
import { Pill } from "../canvas/layers/Pill";
import { toScreen } from "../canvas/viewport";
import type { SelectHover } from "./tools/useSelectTool";

const screenPath = (view: View, points: readonly Point[]) =>
  points
    .map((p, i) => {
      const s = toScreen(view, p);
      return `${i === 0 ? "M" : "L"}${s.x.toFixed(1)} ${s.y.toFixed(1)}`;
    })
    .join("");

interface SelectionOverlayProps {
  readonly plan: Plan;
  readonly selection: Selection | null;
  readonly hover: SelectHover;
  readonly view: View;
  readonly units: "m" | "cm";
}

/** Accent highlight, drag handles and live measurements for whatever is selected. */
export function SelectionOverlay({ plan, selection, hover, view, units }: SelectionOverlayProps) {
  const corners = cornerMap(plan);
  return (
    <g pointerEvents="none">
      {hover && hover.kind === "wall" && hover.id !== (selection?.kind === "wall" ? selection.id : null) && (
        <WallHover plan={plan} id={hover.id} view={view} />
      )}
      {hover && hover.kind === "corner" && corners.get(hover.id) && (
        <Handle p={toScreen(view, corners.get(hover.id) as Point)} faint />
      )}
      {selection?.kind === "wall" && <SelectedWall plan={plan} id={selection.id} view={view} units={units} />}
      {selection?.kind === "corner" && corners.get(selection.id) && (
        <Handle p={toScreen(view, corners.get(selection.id) as Point)} filled />
      )}
      {selection?.kind === "opening" && (
        <SelectedOpening plan={plan} id={selection.id} view={view} units={units} />
      )}
    </g>
  );
}

function WallHover({ plan, id, view }: { readonly plan: Plan; readonly id: string; readonly view: View }) {
  const wall = plan.walls.find((w) => w.id === id);
  const corners = cornerMap(plan);
  const a = wall && corners.get(wall.a);
  const b = wall && corners.get(wall.b);
  if (!wall || !a || !b) return null;
  return (
    <path
      d={screenPath(view, wallPolyline(a, b, wall.bulge))}
      stroke="var(--accent)"
      strokeOpacity={0.18}
      strokeWidth={wall.thickness * view.zoom + 10}
      fill="none"
      strokeLinecap="round"
    />
  );
}

function SelectedWall({
  plan,
  id,
  view,
  units,
}: {
  readonly plan: Plan;
  readonly id: string;
  readonly view: View;
  readonly units: "m" | "cm";
}) {
  const wall = plan.walls.find((w) => w.id === id);
  const corners = cornerMap(plan);
  const a = wall && corners.get(wall.a);
  const b = wall && corners.get(wall.b);
  if (!wall || !a || !b) return null;
  const d = screenPath(view, wallPolyline(a, b, wall.bulge));
  const sa = toScreen(view, a);
  const sb = toScreen(view, b);
  const mid = pointOnWall(a, b, wall.bulge, 0.5);
  const sm = toScreen(view, mid);
  const tangent = tangentOnWall(a, b, wall.bulge, 0.5);
  const angle = (Math.atan2(tangent.y, tangent.x) * 180) / Math.PI;
  const arc = arcOf(a, b, wall.bulge);
  const out = { x: -tangent.y, y: tangent.x };
  const offset = (wall.thickness / 2) * view.zoom + 26;
  const side = wall.bulge >= 0 ? 1 : -1;
  const labelAt = { x: sm.x + out.x * offset * side, y: sm.y + out.y * offset * side };
  return (
    <g>
      <path
        d={d}
        stroke="var(--accent)"
        strokeOpacity={0.22}
        strokeWidth={wall.thickness * view.zoom + 16}
        fill="none"
        strokeLinecap={arc ? "butt" : "round"}
      />
      <path d={d} stroke="var(--accent)" strokeWidth={3} fill="none" />
      {arc && (
        <line
          x1={sa.x}
          y1={sa.y}
          x2={sb.x}
          y2={sb.y}
          stroke="var(--accent)"
          strokeWidth={2}
          strokeDasharray="8 8"
        />
      )}
      <Handle p={sa} />
      <Handle p={sb} />
      <rect
        x={sm.x - 8}
        y={sm.y - 8}
        width={16}
        height={16}
        rx={3}
        fill="var(--accent)"
        stroke="var(--surface)"
        strokeWidth={3}
        transform={`rotate(45 ${sm.x} ${sm.y})`}
      />
      <Pill
        x={labelAt.x}
        y={labelAt.y}
        text={formatLength(wallLength(a, b, wall.bulge), units)}
        tone="accent"
        rotate={readableAngle(angle)}
      />
      {arc && (
        <Pill
          x={labelAt.x + out.x * 30 * side}
          y={labelAt.y + out.y * 30 * side}
          text={`R ${formatLength(arc.r, units)}`}
          tone="soft"
          rotate={readableAngle(angle)}
        />
      )}
    </g>
  );
}

function SelectedOpening({
  plan,
  id,
  view,
  units,
}: {
  readonly plan: Plan;
  readonly id: string;
  readonly view: View;
  readonly units: "m" | "cm";
}) {
  const opening = plan.openings.find((o) => o.id === id);
  const wall = opening && plan.walls.find((w) => w.id === opening.wallId);
  const corners = cornerMap(plan);
  const a = wall && corners.get(wall.a);
  const b = wall && corners.get(wall.b);
  if (!opening || !wall || !a || !b) return null;
  const c = toScreen(view, pointOnWall(a, b, wall.bulge, opening.t));
  const tangent = tangentOnWall(a, b, wall.bulge, opening.t);
  const angle = (Math.atan2(tangent.y, tangent.x) * 180) / Math.PI;
  const w = opening.width * view.zoom;
  const h = wall.thickness * view.zoom + 12;
  return (
    <g>
      <rect
        x={c.x - w / 2}
        y={c.y - h / 2}
        width={w}
        height={h}
        rx={4}
        fill="var(--accent)"
        fillOpacity={0.12}
        stroke="var(--accent)"
        strokeWidth={2}
        transform={`rotate(${angle} ${c.x} ${c.y})`}
      />
      <Pill
        x={c.x - tangent.y * (h / 2 + 18)}
        y={c.y + tangent.x * (h / 2 + 18)}
        text={formatLength(opening.width, units)}
        tone="accent"
        rotate={readableAngle(angle)}
      />
    </g>
  );
}

export function Handle({
  p,
  filled,
  faint,
}: {
  readonly p: Point;
  readonly filled?: boolean;
  readonly faint?: boolean;
}) {
  return (
    <circle
      cx={p.x}
      cy={p.y}
      r={faint ? 6 : 8}
      fill={filled ? "var(--accent)" : "var(--surface)"}
      stroke="var(--accent)"
      strokeWidth={faint ? 2 : 3}
      opacity={faint ? 0.7 : 1}
    />
  );
}
