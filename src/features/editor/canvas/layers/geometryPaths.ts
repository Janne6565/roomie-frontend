import { cornerMap, pointOnWall, tangentOnWall, wallPolyline } from "@/domain/geometry";
import type { Opening, Plan, Point, Wall } from "@/domain/types";
import { reach, wallReach } from "@/domain/wallJoins";

export const polyPath = (points: readonly Point[], close = false): string =>
  points.map((p, i) => `${i === 0 ? "M" : "L"}${p.x.toFixed(4)} ${p.y.toFixed(4)}`).join("") +
  (close ? "Z" : "");

export interface WallShape {
  readonly wall: Wall;
  readonly a: Point;
  readonly b: Point;
  readonly d: string;
  readonly curved: boolean;
}

export function wallShapes(plan: Plan): WallShape[] {
  const corners = cornerMap(plan);
  const ends = wallReach(plan);
  return plan.walls.flatMap((wall) => {
    const a = corners.get(wall.a);
    const b = corners.get(wall.b);
    const end = ends.get(wall.id);
    if (!a || !b || !end) return [];
    // Drawn with butt caps: the wall reaches past its corners only as far as wallReach says.
    const line = [reach(a, end.a), ...wallPolyline(a, b, wall.bulge, 32), reach(b, end.b)];
    return [{ wall, a, b, d: polyPath(line), curved: Math.abs(wall.bulge) > 1e-4 }];
  });
}

export interface OpeningFrame {
  readonly opening: Opening;
  readonly wall: Wall;
  readonly centre: Point;
  /** Degrees of the wall's direction at the opening. */
  readonly angle: number;
}

export function openingFrames(plan: Plan): OpeningFrame[] {
  const corners = cornerMap(plan);
  const walls = new Map(plan.walls.map((w) => [w.id, w]));
  return plan.openings.flatMap((opening) => {
    const wall = walls.get(opening.wallId);
    const a = wall && corners.get(wall.a);
    const b = wall && corners.get(wall.b);
    if (!wall || !a || !b) return [];
    const centre = pointOnWall(a, b, wall.bulge, opening.t);
    const tangent = tangentOnWall(a, b, wall.bulge, opening.t);
    return [{ opening, wall, centre, angle: (Math.atan2(tangent.y, tangent.x) * 180) / Math.PI }];
  });
}
