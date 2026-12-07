import { useNavigate, useParams } from "@tanstack/react-router";
import { useCallback, useEffect, useMemo, useState } from "react";
import { interiorPoint } from "@/domain/geometry";
import type { Point } from "@/domain/types";
import { createPlayer } from "./player";
import { useWalkData } from "./useWalkData";

export function useWalkModeLogic() {
  const navigate = useNavigate();
  const { apartmentId } = useParams({ strict: false }) as { apartmentId: string };
  const data = useWalkData();
  const player = useMemo(() => createPlayer(data.start), [data.start]);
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

  const walkTo = useCallback(
    (p: Point) => {
      player.x = p.x;
      player.z = p.y;
      player.pitch = 0;
      setView("firstperson");
    },
    [player],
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
      if (room) walkTo(interiorPoint(room.polygon));
    },
  };
}
