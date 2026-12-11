import { stackedOnBed } from "./beds";
import { isFlatItem } from "./catalogue";
import { cornerMap, dist, leftNormal, projectOnSegment, rotate } from "./geometry";
import type { Item, Plan, Point } from "./types";

/** The four footprint corners of an item in plan metres, back-left first. */
export function itemCorners(item: Pick<Item, "x" | "y" | "width" | "depth" | "rotation">): Point[] {
  const w = item.width / 2;
  const d = item.depth / 2;
  return [
    { x: -w, y: -d },
    { x: w, y: -d },
    { x: w, y: d },
    { x: -w, y: d },
  ].map((p) => rotate({ x: item.x + p.x, y: item.y + p.y }, item.rotation, item));
}

export interface Overlap {
  readonly otherId: string;
  /** How far the two footprints push into each other, metres. */
  readonly depth: number;
  /** Moving the item by this separates it from the other. */
  readonly push: Point;
}

/** Separating-axis test for two rotated rectangles; null when they only touch or are apart. */
export function overlapOf(a: Item, b: Item): Overlap | null {
  const pa = itemCorners(a);
  const pb = itemCorners(b);
  let best: { depth: number; axis: Point } | null = null;
  for (const poly of [pa, pb]) {
    for (let i = 0; i < 2; i++) {
      const p = poly[i] as Point;
      const q = poly[i + 1] as Point;
      const len = dist(p, q) || 1;
      const axis = { x: -(q.y - p.y) / len, y: (q.x - p.x) / len };
      const project = (pts: Point[]) => pts.map((v) => v.x * axis.x + v.y * axis.y);
      const ra = project(pa);
      const rb = project(pb);
      const depth = Math.min(Math.max(...ra), Math.max(...rb)) - Math.max(Math.min(...ra), Math.min(...rb));
      if (depth <= 0.005) return null;
      if (!best || depth < best.depth) best = { depth, axis };
    }
  }
  if (!best) return null;
  const towardA = (a.x - b.x) * best.axis.x + (a.y - b.y) * best.axis.y >= 0 ? 1 : -1;
  const push = { x: best.axis.x * best.depth * towardA, y: best.axis.y * best.depth * towardA };
  return { otherId: b.id, depth: best.depth, push };
}

/** Overlaps between standing furniture; rugs are walked on and never collide. */
export function overlapsOf(plan: Plan, itemId: string): Overlap[] {
  const item = plan.items.find((i) => i.id === itemId);
  if (!item || isFlatItem(item)) return [];
  return plan.items.flatMap((other) => {
    if (other.id === itemId || isFlatItem(other) || stackedOnBed(item, other)) return [];
    if (item.elevation >= other.elevation + other.height || other.elevation >= item.elevation + item.height)
      return [];
    const o = overlapOf(item, other);
    return o ? [o] : [];
  });
}

export function allOverlaps(plan: Plan): number {
  let count = 0;
  plan.items.forEach((a, i) => {
    for (const b of plan.items.slice(i + 1)) {
      if (isFlatItem(a) || isFlatItem(b) || stackedOnBed(a, b)) continue;
      if (a.elevation >= b.elevation + b.height || b.elevation >= a.elevation + a.height) continue;
      if (overlapOf(a, b)) count++;
    }
  });
  return count;
}

export const WALL_SNAP = 0.25;

/**
 * If the item's back is within reach of a straight wall face, put it flush against the face and
 * turn it so it faces into the room. Returns null when no wall is near.
 */
export function snapToWall(
  plan: Plan,
  item: Pick<Item, "x" | "y" | "width" | "depth" | "rotation">,
): { x: number; y: number; rotation: number } | null {
  const corners = cornerMap(plan);
  let best: { x: number; y: number; rotation: number; gap: number } | null = null;
  for (const wall of plan.walls) {
    if (Math.abs(wall.bulge) > 1e-4) continue;
    const a = corners.get(wall.a);
    const b = corners.get(wall.b);
    if (!a || !b) continue;
    const foot = projectOnSegment(item, a, b);
    if (foot.t <= 0 || foot.t >= 1) continue;
    let n = leftNormal(a, b);
    if ((item.x - foot.point.x) * n.x + (item.y - foot.point.y) * n.y < 0) n = { x: -n.x, y: -n.y };
    const offset = wall.thickness / 2 + item.depth / 2;
    const gap = Math.abs(foot.distance - offset);
    if (gap > WALL_SNAP || (best && gap >= best.gap)) continue;
    const rotation = (Math.atan2(-n.x, n.y) * 180) / Math.PI;
    best = {
      x: foot.point.x + n.x * offset,
      y: foot.point.y + n.y * offset,
      rotation: Math.round(rotation * 100) / 100,
      gap,
    };
  }
  return best && { x: best.x, y: best.y, rotation: best.rotation };
}

/** Rotation in degrees, normalised to [0, 360). */
export function normaliseRotation(deg: number): number {
  const r = ((deg % 360) + 360) % 360;
  return Math.round(r * 100) / 100 === 360 ? 0 : Math.round(r * 100) / 100;
}
