import { useLiveQuery } from "dexie-react-hooks";
import { useMemo } from "react";
import { interiorPoint } from "@/domain/geometry";
import { bounds } from "@/domain/operations";
import { detectRooms } from "@/domain/rooms";
import { db } from "@/local/db";
import { useAppSelector } from "@/store/hooks";
import { obstaclesOf, openYaw, standingSpot, wallPieces } from "./geometry";
import { RADIUS } from "./player";

/** Everything the 3D view derives from the plan, rebuilt only when the plan changes. */
export function useWalkData() {
  const plan = useAppSelector((s) => s.editor.plan);
  const apartmentId = useAppSelector((s) => s.editor.apartmentId);
  const roomHeight =
    useLiveQuery(
      async () => (apartmentId ? (await db.apartments.get(apartmentId))?.roomHeight : undefined),
      [apartmentId],
    ) ?? 2.5;
  return useMemo(() => {
    const rooms = detectRooms(plan);
    const { pieces, panes } = wallPieces(plan, roomHeight);
    const box = bounds(plan) ?? { minX: -3, minY: -3, maxX: 3, maxY: 3 };
    const obstacles = obstaclesOf(plan, pieces);
    // The biggest room with a free spot; the room's middle only if every room is full.
    const bySize = [...rooms].sort((a, b) => b.area - a.area);
    const free = bySize.map((r) => standingSpot(r.polygon, obstacles, RADIUS)).find((p) => p !== null);
    const largest = bySize[0];
    const start =
      free ??
      (largest
        ? interiorPoint(largest.polygon)
        : { x: (box.minX + box.maxX) / 2, y: (box.minY + box.maxY) / 2 });
    return {
      plan,
      rooms,
      roomHeight,
      pieces,
      panes,
      obstacles,
      bounds: box,
      start,
      startYaw: openYaw(start, obstacles),
    };
  }, [plan, roomHeight]);
}

export type WalkData = ReturnType<typeof useWalkData>;
