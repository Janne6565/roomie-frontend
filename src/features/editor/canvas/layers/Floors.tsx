import type { Room } from "@/domain/rooms";
import { polyPath } from "./geometryPaths";

/** Room fills: plain paper in Layout, the chosen floor finish in Furnish. */
export function Floors({
  rooms,
  finishes,
  selectedKey,
}: {
  readonly rooms: readonly Room[];
  readonly finishes: boolean;
  readonly selectedKey?: string | null;
}) {
  return (
    <g>
      {rooms.map((room) => (
        <path
          key={room.key}
          d={polyPath(room.polygon, true)}
          fill={finishes ? `url(#floor-${room.floor})` : "var(--room-fill)"}
          stroke={room.key === selectedKey ? "var(--accent)" : "none"}
          strokeWidth={room.key === selectedKey ? 2 : 0}
          vectorEffect="non-scaling-stroke"
        />
      ))}
    </g>
  );
}
