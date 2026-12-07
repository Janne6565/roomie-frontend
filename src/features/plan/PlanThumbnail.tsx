import { useMemo } from "react";
import { cornerMap, wallPolyline } from "@/domain/geometry";
import { bounds } from "@/domain/operations";
import { detectRooms } from "@/domain/rooms";
import type { Plan, Point } from "@/domain/types";

const UNIT = 100;

const path = (points: readonly Point[], close: boolean): string =>
  points
    .map((p, i) => `${i === 0 ? "M" : "L"}${(p.x * UNIT).toFixed(1)} ${(p.y * UNIT).toFixed(1)}`)
    .join("") + (close ? "Z" : "");

/** The dashboard card's plan: room fills and walls, no furniture or labels. */
export function PlanThumbnail({ plan }: { readonly plan: Plan }) {
  const drawing = useMemo(() => {
    const box = bounds({ ...plan, items: [] });
    if (!box) return null;
    const corners = cornerMap(plan);
    const pad = 0.8;
    const viewBox = [
      box.minX - pad,
      box.minY - pad,
      box.maxX - box.minX + 2 * pad,
      box.maxY - box.minY + 2 * pad,
    ]
      .map((v) => (v * UNIT).toFixed(0))
      .join(" ");
    const rooms = detectRooms(plan).map((r) => path(r.polygon, true));
    const walls = plan.walls.flatMap((w) => {
      const a = corners.get(w.a);
      const b = corners.get(w.b);
      return a && b
        ? [{ id: w.id, d: path(wallPolyline(a, b, w.bulge), false), width: w.thickness * UNIT }]
        : [];
    });
    return { viewBox, rooms, walls };
  }, [plan]);

  if (!drawing) return <EmptyThumbnail />;
  return (
    <svg viewBox={drawing.viewBox} width="100%" height="100%" preserveAspectRatio="xMidYMid meet" aria-hidden>
      {drawing.rooms.map((d) => (
        <path key={d} d={d} fill="var(--room-fill)" />
      ))}
      <g stroke="var(--wall)" strokeLinecap="square" strokeLinejoin="miter" fill="none">
        {drawing.walls.map((w) => (
          <path key={w.id} d={w.d} strokeWidth={w.width} />
        ))}
      </g>
    </svg>
  );
}

function EmptyThumbnail() {
  return (
    <svg viewBox="0 0 100 70" width="100%" height="100%" aria-hidden>
      <rect
        x="22"
        y="12"
        width="56"
        height="46"
        rx="3"
        fill="none"
        stroke="var(--line2)"
        strokeWidth="1.5"
        strokeDasharray="4 4"
      />
    </svg>
  );
}
