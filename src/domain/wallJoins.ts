import { cornerMap, tangentOnWall } from "./geometry";
import type { Plan, Point, Wall } from "./types";

/** How far a wall reaches past each of its corners, in metres, and which way is "out" there. */
export interface WallEnd {
  readonly extend: number;
  /** Unit vector pointing away from the wall at that corner. */
  readonly out: Point;
}

export interface WallReach {
  readonly a: WallEnd;
  readonly b: WallEnd;
}

/** Unit direction leaving `corner` along `wall`. */
function leaving(wall: Wall, corner: string, a: Point, b: Point): Point {
  if (wall.a === corner) return tangentOnWall(a, b, wall.bulge, 0);
  const t = tangentOnWall(a, b, wall.bulge, 1);
  return { x: -t.x, y: -t.y };
}

/**
 * Each wall reaches past a corner by half the thickness of the walls meeting it there, so it
 * closes the corner up to their outer face but never past it, however thick it is itself. The
 * reach shrinks with the angle (|sin|): walls that continue in a straight line just butt together.
 * A free end stops at its corner.
 */
export function wallReach(plan: Plan): Map<string, WallReach> {
  const corners = cornerMap(plan);
  const byCorner = new Map<string, Wall[]>();
  for (const w of plan.walls) for (const c of [w.a, w.b]) byCorner.set(c, [...(byCorner.get(c) ?? []), w]);
  const result = new Map<string, WallReach>();
  for (const wall of plan.walls) {
    const a = corners.get(wall.a);
    const b = corners.get(wall.b);
    if (!a || !b) continue;
    const end = (corner: string): WallEnd => {
      const along = leaving(wall, corner, a, b);
      const out = { x: -along.x, y: -along.y };
      let extend = 0;
      for (const other of byCorner.get(corner) ?? []) {
        if (other.id === wall.id) continue;
        const oa = corners.get(other.a);
        const ob = corners.get(other.b);
        if (!oa || !ob) continue;
        const v = leaving(other, corner, oa, ob);
        const sin = Math.abs(along.x * v.y - along.y * v.x);
        extend = Math.max(extend, (other.thickness / 2) * sin);
      }
      return { extend, out };
    };
    result.set(wall.id, { a: end(wall.a), b: end(wall.b) });
  }
  return result;
}

/** `p` pushed `end.extend` metres outwards. */
export const reach = (p: Point, end: WallEnd): Point => ({
  x: p.x + end.out.x * end.extend,
  y: p.y + end.out.y * end.extend,
});
