import { useMemo } from "react";
import { cornerMap, pointOnWall, wallLength, wallPolyline } from "@/domain/geometry";
import { bounds } from "@/domain/operations";
import { detectRooms } from "@/domain/rooms";
import type { Plan } from "@/domain/types";
import { polyPath } from "../../canvas/layers/geometryPaths";

/** A static drawing of a plan with every wall's length; `solved` paints changed walls accent. */
export function AreaFigure({
  plan,
  reference,
  label,
}: {
  readonly plan: Plan;
  readonly reference?: Plan;
  readonly label: string;
}) {
  const drawing = useMemo(() => {
    const box = bounds({ ...plan, items: [] });
    if (!box) return null;
    const span = Math.max(box.maxX - box.minX, box.maxY - box.minY, 1);
    const pad = span * 0.12;
    const corners = cornerMap(plan);
    const before = reference ? cornerMap(reference) : null;
    const walls = plan.walls.flatMap((w) => {
      const a = corners.get(w.a);
      const b = corners.get(w.b);
      if (!a || !b) return [];
      const length = wallLength(a, b, w.bulge);
      const a0 = before?.get(w.a);
      const b0 = before?.get(w.b);
      const changed = a0 && b0 ? Math.abs(wallLength(a0, b0, w.bulge) - length) > 0.005 : false;
      return [
        {
          id: w.id,
          d: polyPath(wallPolyline(a, b, w.bulge)),
          thickness: w.thickness,
          mid: pointOnWall(a, b, w.bulge, 0.5),
          length,
          locked: w.lockedLength !== null,
          changed,
        },
      ];
    });
    return {
      viewBox: `${box.minX - pad} ${box.minY - pad} ${box.maxX - box.minX + 2 * pad} ${box.maxY - box.minY + 2 * pad}`,
      rooms: detectRooms(plan).map((r) => ({
        d: polyPath(r.polygon, true),
        share: r.share,
        label: r.label,
        name: r.name,
      })),
      walls,
      font: span / 32,
    };
  }, [plan, reference]);
  if (!drawing) return null;
  return (
    <svg
      viewBox={drawing.viewBox}
      width="100%"
      height="100%"
      preserveAspectRatio="xMidYMid meet"
      role="img"
      aria-label={label}
      className="block"
    >
      {drawing.rooms.map((r) => (
        <path key={r.d} d={r.d} fill="var(--room-fill)" fillOpacity={r.share < 1 ? 0.35 : 1} />
      ))}
      {drawing.rooms.map((r) => (
        <text
          key={`n${r.d}`}
          x={r.label.x}
          y={r.label.y}
          textAnchor="middle"
          fontFamily="DM Sans Variable, sans-serif"
          fontSize={drawing.font * 1.15}
          fontWeight={600}
          fill="var(--ink2)"
        >
          <tspan x={r.label.x} dy={r.share < 1 ? -drawing.font * 0.3 : drawing.font * 0.35}>
            {r.name}
          </tspan>
          {r.share < 1 && (
            <tspan
              x={r.label.x}
              dy={drawing.font * 1.3}
              fontFamily="DM Mono, monospace"
              fontSize={drawing.font}
              fontWeight={400}
              fill="var(--accent-ink)"
            >
              {Math.round(r.share * 100)} %
            </tspan>
          )}
        </text>
      ))}
      {drawing.walls.map((w) => (
        <path
          key={w.id}
          d={w.d}
          stroke={w.changed ? "var(--accent)" : "var(--wall)"}
          strokeWidth={w.thickness}
          strokeLinecap="square"
          fill="none"
        />
      ))}
      {drawing.walls.map((w) => (
        <text
          key={`t${w.id}`}
          x={w.mid.x}
          y={w.mid.y - drawing.font * 0.9}
          textAnchor="middle"
          fontFamily="DM Mono, monospace"
          fontSize={drawing.font}
          fill={w.locked ? "var(--ink)" : w.changed ? "var(--accent-ink)" : "var(--muted)"}
          fontWeight={w.locked ? 700 : 400}
          textDecoration={w.locked ? "underline" : undefined}
        >
          {w.length.toFixed(2)}
        </text>
      ))}
    </svg>
  );
}
