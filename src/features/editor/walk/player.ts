import type { Point } from "@/domain/types";

/** Where the walker stands and looks; mutated every frame, read by the HUD a few times a second. */
export interface Player {
  x: number;
  z: number;
  yaw: number;
  pitch: number;
}

export const EYE = 1.65;
export const RADIUS = 0.22;

export function createPlayer(at: Point, yaw = 0): Player {
  return { x: at.x, z: at.y, yaw, pitch: 0 };
}
