import { cornerMap, dist, projectOnWall, snap as roundTo } from "./geometry";
import type { Plan, Point } from "./types";

export interface SnapOptions {
  readonly grid: boolean;
  readonly angle: boolean;
  readonly ends: boolean;
  readonly faces: boolean;
  /** Plan metres within which a corner or wall pulls the point. */
  readonly tolerance: number;
  /** The previous point of a wall being drawn; enables angle snapping. */
  readonly from?: Point;
  /** A corner being dragged must not snap onto itself. */
  readonly excludeCorner?: string;
  /** Shift held: no angle or grid, only hard targets. */
  readonly free?: boolean;
}

export type SnapKind = "corner" | "wall" | "angle" | "grid" | "none";

export interface SnapResult {
  readonly point: Point;
  readonly kind: SnapKind;
  readonly cornerId?: string;
  /** Angle from `from` in degrees when angle snapping applied. */
  readonly angle?: number;
}

export const GRID_STEP = 0.1;
const ANGLE_STEP = 15;

export function snapPoint(plan: Plan, raw: Point, options: SnapOptions): SnapResult {
  if (options.ends) {
    let best: { id: string; d: number; p: Point } | null = null;
    for (const c of plan.corners) {
      if (c.id === options.excludeCorner) continue;
      const d = dist(c, raw);
      if (d <= options.tolerance && (!best || d < best.d)) best = { id: c.id, d, p: c };
    }
    if (best) return { point: { x: best.p.x, y: best.p.y }, kind: "corner", cornerId: best.id };
  }

  if (options.from && options.angle && !options.free) {
    const from = options.from;
    const length = dist(from, raw);
    if (length > 1e-6) {
      const degrees = (Math.atan2(raw.y - from.y, raw.x - from.x) * 180) / Math.PI;
      const snapped = Math.round(degrees / ANGLE_STEP) * ANGLE_STEP;
      const radians = (snapped * Math.PI) / 180;
      const snappedLength = options.grid ? Math.max(GRID_STEP, roundTo(length, GRID_STEP / 2)) : length;
      const point = {
        x: from.x + Math.cos(radians) * snappedLength,
        y: from.y + Math.sin(radians) * snappedLength,
      };
      const onWall = options.faces ? wallTarget(plan, point, options) : null;
      // A wall within reach of the angle-snapped point wins only if it lies along the same ray.
      if (onWall && Math.abs(angleTo(from, onWall) - snapped) < 1) return { point: onWall, kind: "wall" };
      return { point, kind: "angle", angle: snapped };
    }
  }

  if (options.faces) {
    const onWall = wallTarget(plan, raw, options);
    if (onWall) return { point: onWall, kind: "wall" };
  }

  if (options.grid && !options.free)
    return { point: { x: roundTo(raw.x, GRID_STEP), y: roundTo(raw.y, GRID_STEP) }, kind: "grid" };
  return { point: raw, kind: "none" };
}

function wallTarget(plan: Plan, p: Point, options: SnapOptions): Point | null {
  const corners = cornerMap(plan);
  let best: { d: number; p: Point } | null = null;
  for (const w of plan.walls) {
    if (options.excludeCorner && (w.a === options.excludeCorner || w.b === options.excludeCorner)) continue;
    const a = corners.get(w.a);
    const b = corners.get(w.b);
    if (!a || !b) continue;
    const hit = projectOnWall(p, a, b, w.bulge);
    if (hit.distance <= options.tolerance && (!best || hit.distance < best.d))
      best = { d: hit.distance, p: hit.point };
  }
  return best?.p ?? null;
}

function angleTo(from: Point, to: Point): number {
  return (Math.atan2(to.y - from.y, to.x - from.x) * 180) / Math.PI;
}
