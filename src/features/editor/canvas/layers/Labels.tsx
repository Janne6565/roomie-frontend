import { pointInPolygon, pointOnWall, tangentOnWall, wallLength } from "@/domain/geometry";
import type { Room } from "@/domain/rooms";
import { formatArea, formatLength } from "@/lib/format";
import type { View } from "@/store/editorSlice";
import { toScreen } from "../viewport";
import type { WallShape } from "./geometryPaths";
import { Pill } from "./Pill";

/** Keeps label text upright: angles are folded into (-90°, 90°]. */
export function readableAngle(degrees: number): number {
  let a = ((degrees % 360) + 360) % 360;
  if (a > 90 && a <= 270) a -= 180;
  if (a > 270) a -= 360;
  return a;
}

export function RoomLabels({
  rooms,
  view,
  showArea = true,
}: {
  readonly rooms: readonly Room[];
  readonly view: View;
  readonly showArea?: boolean;
}) {
  if (view.zoom < 18) return null;
  return (
    <g pointerEvents="none">
      {rooms.map((room) => {
        const p = toScreen(view, room.label);
        return (
          <g key={room.key}>
            <text
              x={p.x}
              y={p.y}
              textAnchor="middle"
              fontFamily="DM Sans Variable, sans-serif"
              fontSize={13}
              fontWeight={600}
              fill="var(--ink2)"
            >
              {room.name}
            </text>
            {showArea && (
              <text
                x={p.x}
                y={p.y + 16}
                textAnchor="middle"
                fontFamily="DM Mono, monospace"
                fontSize={11}
                fill="var(--muted)"
              >
                {formatArea(room.area)}
                {room.share < 1 && ` · ${Math.round(room.share * 100)} %`}
              </text>
            )}
          </g>
        );
      })}
    </g>
  );
}

/** A length pill on the room side of every wall; skipped when zoomed far out. */
export function WallDimensions({
  walls,
  rooms,
  view,
  units,
  skip,
}: {
  readonly walls: readonly WallShape[];
  readonly rooms: readonly Room[];
  readonly view: View;
  readonly units: "m" | "cm";
  readonly skip?: string | null;
}) {
  if (view.zoom < 22) return null;
  return (
    <g pointerEvents="none">
      {walls.map(({ wall, a, b }) => {
        if (wall.id === skip) return null;
        const length = wallLength(a, b, wall.bulge);
        if (length * view.zoom < 70) return null;
        const mid = pointOnWall(a, b, wall.bulge, 0.5);
        const tangent = tangentOnWall(a, b, wall.bulge, 0.5);
        const normal = { x: -tangent.y, y: tangent.x };
        const reach = wall.thickness / 2 + 16 / view.zoom;
        const left = { x: mid.x + normal.x * reach, y: mid.y + normal.y * reach };
        const right = { x: mid.x - normal.x * reach, y: mid.y - normal.y * reach };
        const inside = rooms.some((r) => pointInPolygon(left, r.polygon)) ? left : right;
        const p = toScreen(view, inside);
        return (
          <Pill
            key={wall.id}
            x={p.x}
            y={p.y}
            text={formatLength(length, units)}
            rotate={readableAngle((Math.atan2(tangent.y, tangent.x) * 180) / Math.PI)}
          />
        );
      })}
    </g>
  );
}
