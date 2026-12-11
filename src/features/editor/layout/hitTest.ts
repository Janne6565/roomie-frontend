import { drawOrder, isFlatItem } from "@/domain/catalogue";
import { cornerMap, dist, pointInPolygon, pointOnWall, projectOnWall, rotate } from "@/domain/geometry";
import type { Room } from "@/domain/rooms";
import type { Item, Opening, Plan, Point } from "@/domain/types";

export type Hit =
  | { readonly kind: "corner"; readonly id: string }
  | { readonly kind: "opening"; readonly id: string }
  | { readonly kind: "wall"; readonly id: string; readonly t: number }
  | { readonly kind: "room"; readonly room: Room }
  | { readonly kind: "item"; readonly id: string };

/** Screen pixels that count as "on" something, whatever the zoom. */
export const HIT_PX = 9;

export function hitCorner(plan: Plan, p: Point, tolerance: number): string | null {
  let best: { id: string; d: number } | null = null;
  for (const c of plan.corners) {
    const d = dist(c, p);
    if (d <= tolerance && (!best || d < best.d)) best = { id: c.id, d };
  }
  return best?.id ?? null;
}

export function hitOpening(plan: Plan, p: Point, tolerance: number): Opening | null {
  const corners = cornerMap(plan);
  for (const o of plan.openings) {
    const wall = plan.walls.find((w) => w.id === o.wallId);
    const a = wall && corners.get(wall.a);
    const b = wall && corners.get(wall.b);
    if (!wall || !a || !b) continue;
    const hit = projectOnWall(p, a, b, wall.bulge);
    const length = dist(a, b) || 1;
    if (hit.distance <= wall.thickness / 2 + tolerance && Math.abs(hit.t - o.t) * length <= o.width / 2)
      return o;
  }
  return null;
}

export function hitWall(plan: Plan, p: Point, tolerance: number): { id: string; t: number } | null {
  const corners = cornerMap(plan);
  let best: { id: string; t: number; d: number } | null = null;
  for (const w of plan.walls) {
    const a = corners.get(w.a);
    const b = corners.get(w.b);
    if (!a || !b) continue;
    const hit = projectOnWall(p, a, b, w.bulge);
    if (hit.distance <= w.thickness / 2 + tolerance && (!best || hit.distance < best.d))
      best = { id: w.id, t: hit.t, d: hit.distance };
  }
  return best ? { id: best.id, t: best.t } : null;
}

export function hitItem(items: readonly Item[], p: Point): Item | null {
  // Topmost as drawn first (a mattress over its bed); rugs are hit last so a chair on a rug wins.
  const ordered = drawOrder(items).reverse();
  const hits = ordered.filter((item) => {
    const local = rotate(p, -item.rotation, { x: item.x, y: item.y });
    return Math.abs(local.x - item.x) <= item.width / 2 && Math.abs(local.y - item.y) <= item.depth / 2;
  });
  return hits.find((item) => !isFlatItem(item)) ?? hits[0] ?? null;
}

export function hitLayout(plan: Plan, rooms: readonly Room[], p: Point, tolerance: number): Hit | null {
  const corner = hitCorner(plan, p, tolerance);
  if (corner) return { kind: "corner", id: corner };
  const opening = hitOpening(plan, p, tolerance);
  if (opening) return { kind: "opening", id: opening.id };
  const wall = hitWall(plan, p, tolerance);
  if (wall) return { kind: "wall", ...wall };
  const room = rooms.find((r) => pointInPolygon(p, r.polygon));
  return room ? { kind: "room", room } : null;
}

/** The handle in the middle of a wall that bends it. */
export function bulgeHandle(plan: Plan, wallId: string): Point | null {
  const wall = plan.walls.find((w) => w.id === wallId);
  const corners = cornerMap(plan);
  const a = wall && corners.get(wall.a);
  const b = wall && corners.get(wall.b);
  return wall && a && b ? pointOnWall(a, b, wall.bulge, 0.5) : null;
}
