import type { Room } from "@/domain/rooms";
import { polyPath } from "./geometryPaths";

/** Room fills: plain paper in Layout, the chosen floor finish in Furnish. */
export function Floors({
  rooms,
  finishes,
  selectedKey,
  opacity = 1,
}: {
  readonly rooms: readonly Room[];
  readonly finishes: boolean;
  readonly selectedKey?: string | null;
  /** Below 1 lets the floor plan image underneath show through the fills. */
  readonly opacity?: number;
}) {
  return (
    <g>
      {rooms.map((room) => (
        <path
          key={room.key}
          d={polyPath(room.polygon, true)}
          fill={finishes ? `url(#floor-${room.floor})` : "var(--room-fill)"}
          // Balconies and other part-counted areas stay lighter in Layout, so they read as outside.
          fillOpacity={!finishes && room.share < 1 ? opacity * 0.35 : opacity}
          stroke={room.key === selectedKey ? "var(--accent)" : "none"}
          strokeWidth={room.key === selectedKey ? 2 : 0}
          vectorEffect="non-scaling-stroke"
        />
      ))}
    </g>
  );
}
