import { useMemo } from "react";
import { solveForArea } from "@/domain/areaSolver";
import { detectRooms, totalArea } from "@/domain/rooms";
import { useAppSelector } from "@/store/hooks";

/** The sketch, the typed target and the solved plan, shared by the area view and its panel. */
export function useAreaSolution() {
  const plan = useAppSelector((s) => s.editor.plan);
  const target = useAppSelector((s) => s.editor.areaTarget);
  const rooms = useMemo(() => detectRooms(plan), [plan]);
  const sketched = totalArea(rooms);
  const solution = useMemo(
    () => (target && target > 0 && rooms.length > 0 ? solveForArea(plan, target) : null),
    [plan, target, rooms.length],
  );
  return { plan, rooms, sketched, target, solution };
}
