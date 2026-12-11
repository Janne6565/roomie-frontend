import { useNavigate, useParams } from "@tanstack/react-router";
import { useCallback, useEffect, useMemo, useState } from "react";
import { interiorPoint, pointInPolygon } from "@/domain/geometry";
import type { Point } from "@/domain/types";
import { canStand, openYaw, standingSpot } from "./geometry";
import { createPlayer, RADIUS } from "./player";
import { useWalkData } from "./useWalkData";

export function useWalkModeLogic() {
  const navigate = useNavigate();
  const { apartmentId } = useParams({ strict: false }) as { apartmentId: string };
  const data = useWalkData();
  const player = useMemo(() => createPlayer(data.start, data.startYaw), [data.start, data.startYaw]);
  const [view, setView] = useState<"firstperson" | "dollhouse">("firstperson");
  const [hour, setHour] = useState(14);
  const [resetKey, setResetKey] = useState(0);

  const exit = useCallback(
    () => void navigate({ to: "/apartments/$apartmentId/layout", params: { apartmentId } }),
    [navigate, apartmentId],
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !document.pointerLockElement) exit();
    };
    globalThis.addEventListener("keydown", onKey);
    return () => globalThis.removeEventListener("keydown", onKey);
  }, [exit]);

  /** Steps in at `p`, or at the nearest free spot of its room when `p` is in furniture or a wall. */
  const walkTo = useCallback(
    (p: Point) => {
      const o = data.obstacles;
      const room = data.rooms.find((r) => pointInPolygon(p, r.polygon));
      const at = canStand(p, RADIUS + 0.05, o)
        ? p
        : ((room && standingSpot(room.polygon, o, RADIUS, p)) ?? p);
      player.x = at.x;
      player.z = at.y;
      player.yaw = openYaw(at, o);
      player.pitch = 0;
      setView("firstperson");
    },
    [player, data],
  );

  return {
    data,
    player,
    view,
    setView,
    hour,
    setHour,
    resetKey,
    resetView: () => setResetKey((k) => k + 1),
    exit,
    walkTo,
    walkToRoom: (key: string) => {
      const room = data.rooms.find((r) => r.key === key);
      if (room) walkTo(standingSpot(room.polygon, data.obstacles, RADIUS) ?? interiorPoint(room.polygon));
    },
  };
}
