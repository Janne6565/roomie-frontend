import { cornerMap, dist, pointOnWall, tangentOnWall } from "@/domain/geometry";
import { OPENING_DEFAULTS } from "@/domain/operations";
import type { OpeningKind, Plan, Point } from "@/domain/types";
import { formatLength } from "@/lib/format";
import type { View } from "@/store/editorSlice";
import { readableAngle } from "../../canvas/layers/Labels";
import { Pill } from "../../canvas/layers/Pill";
import { toScreen } from "../../canvas/viewport";
import type { OpeningPreview } from "./useOpeningTool";

export function RectOverlay({
  rect,
  view,
  units,
}: {
  readonly rect: { a: Point; b: Point } | null;
  readonly view: View;
  readonly units: "m" | "cm";
}) {
  if (!rect) return null;
  const a = toScreen(view, rect.a);
  const b = toScreen(view, rect.b);
  const x = Math.min(a.x, b.x);
  const y = Math.min(a.y, b.y);
  const w = Math.abs(a.x - b.x);
  const h = Math.abs(a.y - b.y);
  const area = Math.abs(rect.a.x - rect.b.x) * Math.abs(rect.a.y - rect.b.y);
  return (
    <g pointerEvents="none">
      <rect
        x={x}
        y={y}
        width={w}
        height={h}
        fill="var(--accent-soft)"
        fillOpacity={0.6}
        stroke="var(--accent)"
        strokeWidth={2.5}
        strokeDasharray="10 7"
        rx={4}
      />
      <Pill
        x={x + w / 2}
        y={y - 16}
        text={formatLength(Math.abs(rect.a.x - rect.b.x), units)}
        tone="accent"
      />
      <Pill
        x={x - 16}
        y={y + h / 2}
        text={formatLength(Math.abs(rect.a.y - rect.b.y), units)}
        tone="accent"
        rotate={-90}
      />
      {w > 90 && h > 40 && <Pill x={x + w / 2} y={y + h / 2} text={`${area.toFixed(1)} m²`} tone="soft" />}
    </g>
  );
}

export function MeasureOverlay({
  line,
  view,
  units,
}: {
  readonly line: { a: Point; b: Point } | null;
  readonly view: View;
  readonly units: "m" | "cm";
}) {
  if (!line) return null;
  const a = toScreen(view, line.a);
  const b = toScreen(view, line.b);
  const angle = (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI;
  return (
    <g pointerEvents="none">
      <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke="var(--accent)" strokeWidth={2} />
      {[a, b].map((p) => (
        <circle key={`${p.x},${p.y}`} cx={p.x} cy={p.y} r={4.5} fill="var(--accent)" />
      ))}
      <Pill
        x={(a.x + b.x) / 2}
        y={(a.y + b.y) / 2 - 16}
        text={formatLength(dist(line.a, line.b), units)}
        tone="dark"
        rotate={readableAngle(angle)}
      />
    </g>
  );
}

export function OpeningPreviewOverlay({
  plan,
  preview,
  kind,
  view,
}: {
  readonly plan: Plan;
  readonly preview: OpeningPreview | null;
  readonly kind: OpeningKind;
  readonly view: View;
}) {
  if (!preview) return null;
  const wall = plan.walls.find((w) => w.id === preview.wallId);
  const corners = cornerMap(plan);
  const a = wall && corners.get(wall.a);
  const b = wall && corners.get(wall.b);
  if (!wall || !a || !b) return null;
  const c = toScreen(view, pointOnWall(a, b, wall.bulge, preview.t));
  const tangent = tangentOnWall(a, b, wall.bulge, preview.t);
  const angle = (Math.atan2(tangent.y, tangent.x) * 180) / Math.PI;
  const w = OPENING_DEFAULTS[kind].width * view.zoom;
  const h = wall.thickness * view.zoom + 10;
  const colour = preview.fits ? "var(--accent)" : "var(--danger)";
  return (
    <rect
      pointerEvents="none"
      x={c.x - w / 2}
      y={c.y - h / 2}
      width={w}
      height={h}
      rx={3}
      fill={colour}
      fillOpacity={0.25}
      stroke={colour}
      strokeWidth={2}
      transform={`rotate(${angle} ${c.x} ${c.y})`}
    />
  );
}
