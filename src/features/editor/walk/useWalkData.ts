import { useLiveQuery } from "dexie-react-hooks";
import { useMemo } from "react";
import { interiorPoint } from "@/domain/geometry";
import { bounds } from "@/domain/operations";
import { detectRooms } from "@/domain/rooms";
import { db } from "@/local/db";
import { useAppSelector } from "@/store/hooks";
import { obstaclesOf, wallPieces } from "./geometry";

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
    const largest = [...rooms].sort((a, b) => b.area - a.area)[0];
    const start = largest
      ? interiorPoint(largest.polygon)
      : { x: (box.minX + box.maxX) / 2, y: (box.minY + box.maxY) / 2 };
    return {
      plan,
      rooms,
      roomHeight,
      pieces,
      panes,
      obstacles: obstaclesOf(plan, pieces),
      bounds: box,
      start,
    };
  }, [plan, roomHeight]);
}

export type WalkData = ReturnType<typeof useWalkData>;
