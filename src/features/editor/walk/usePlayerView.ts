import { useEffect, useState } from "react";
import { pointInPolygon } from "@/domain/geometry";
import type { Room } from "@/domain/rooms";
import type { Player } from "./player";

/** A copy of the player for the HUD, refreshed a few times a second rather than every frame. */
export function usePlayerView(player: Player, rooms: readonly Room[]) {
  const [view, setView] = useState({ x: player.x, z: player.z, yaw: player.yaw });
  useEffect(() => {
    const id = setInterval(
      () =>
        setView((v) =>
          v.x === player.x && v.z === player.z && v.yaw === player.yaw
            ? v
            : { x: player.x, z: player.z, yaw: player.yaw },
        ),
      120,
    );
    return () => clearInterval(id);
  }, [player]);
  const room = rooms.find((r) => pointInPolygon({ x: view.x, y: view.z }, r.polygon));
  return { ...view, room };
}
