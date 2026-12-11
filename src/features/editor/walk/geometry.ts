import { isFlatItem } from "@/domain/catalogue";
import { itemCorners } from "@/domain/furnish";
import { centroid, cornerMap, dist, pointInPolygon, projectOnSegment, wallPolyline } from "@/domain/geometry";
import type { Opening, Plan, Point } from "@/domain/types";
import { wallReach } from "@/domain/wallJoins";

/** One solid block of wall in plan metres: a segment, extruded from y0 to y1. */
export interface WallPiece {
  readonly key: string;
  readonly a: Point;
  readonly b: Point;
  readonly thickness: number;
  readonly y0: number;
  readonly y1: number;
}

/** A window pane to draw as glass. */
export interface Pane {
  readonly key: string;
  readonly a: Point;
  readonly b: Point;
  readonly y0: number;
  readonly y1: number;
}

const lerp = (a: Point, b: Point, t: number): Point => ({
  x: a.x + (b.x - a.x) * t,
  y: a.y + (b.y - a.y) * t,
});

/**
 * Walls become boxes with their doors and windows cut out: full-height pieces between openings,
 * a lintel above each opening and, for windows, a parapet below. Curved walls are split into
 * short straight pieces first, and an opening is cut from whichever piece it falls on.
 */
export function wallPieces(plan: Plan, roomHeight: number): { pieces: WallPiece[]; panes: Pane[] } {
  const corners = cornerMap(plan);
  const reach = wallReach(plan);
  const pieces: WallPiece[] = [];
  const panes: Pane[] = [];
  for (const wall of plan.walls) {
    const a = corners.get(wall.a);
    const b = corners.get(wall.b);
    if (!a || !b) continue;
    const height = wall.height ?? roomHeight;
    const line = wallPolyline(a, b, wall.bulge, 16);
    const lengths = line.slice(1).map((p, i) => dist(line[i] as Point, p));
    const total = lengths.reduce((s, l) => s + l, 0);
    if (total < 1e-3) continue;
    const openings = plan.openings.filter((o) => o.wallId === wall.id);
    const ends = reach.get(wall.id);
    const last = lengths.length - 1;
    let start = 0;
    lengths.forEach((len, i) => {
      const p = line[i] as Point;
      const q = line[i + 1] as Point;
      const here = openings
        .map((o) => ({ o, from: o.t * total - o.width / 2 - start, to: o.t * total + o.width / 2 - start }))
        .filter(({ from, to }) => to > 0 && from < len)
        .map(({ o, from, to }) => ({ o, from: Math.max(0, from), to: Math.min(len, to) }))
        .sort((x, y) => x.from - y.from);
      let cursor = 0;
      // How far a piece reaches past its segment: to the neighbours' outer face at the wall's
      // corners (wallReach), just under half the thickness where a curved wall's segments meet so
      // the bend closes, and not at all into an opening.
      const joint = wall.thickness * 0.49;
      const before = (from: number) => (from > 1e-6 ? 0 : i === 0 ? (ends?.a.extend ?? 0) : joint);
      const after = (to: number) => (to < len - 1e-6 ? 0 : i === last ? (ends?.b.extend ?? 0) : joint);
      const solid = (from: number, to: number, y0: number, y1: number, tag: string) => {
        if (to - from < 1e-3 || y1 - y0 < 1e-3) return;
        pieces.push({
          key: `${wall.id}:${i}:${tag}`,
          a: lerp(p, q, (from - before(from)) / len),
          b: lerp(p, q, (to + after(to)) / len),
          thickness: wall.thickness,
          y0,
          y1,
        });
      };
      here.forEach(({ o, from, to }, k) => {
        solid(cursor, from, 0, height, `s${k}`);
        cutOpening(o, height, (y0, y1, tag) => solid(from, to, y0, y1, `${o.id}${tag}`));
        if (o.kind === "window")
          panes.push({
            key: `${o.id}:${i}`,
            a: lerp(p, q, from / len),
            b: lerp(p, q, to / len),
            y0: o.sill,
            y1: Math.min(height, o.sill + o.height),
          });
        cursor = Math.max(cursor, to);
      });
      solid(cursor, len, 0, height, "end");
      start += len;
    });
  }
  return { pieces, panes };
}

function cutOpening(o: Opening, height: number, add: (y0: number, y1: number, tag: string) => void) {
  const sill = o.kind === "window" ? o.sill : 0;
  const top = Math.min(height, sill + o.height);
  if (sill > 0) add(0, sill, "below");
  if (top < height) add(top, height, "above");
}

/** Things the walker bumps into: wall pieces that reach the knees, and standing furniture. */
export interface Obstacles {
  readonly segments: readonly { a: Point; b: Point; half: number }[];
  readonly boxes: readonly Point[][];
}

export const KNEE = 0.6;

export function obstaclesOf(plan: Plan, pieces: readonly WallPiece[]): Obstacles {
  return {
    segments: pieces.filter((p) => p.y0 < KNEE).map((p) => ({ a: p.a, b: p.b, half: p.thickness / 2 })),
    boxes: plan.items
      .filter((i) => !isFlatItem(i) && i.elevation < KNEE && i.height > 0.1)
      .map((i) => itemCorners(i)),
  };
}

/** Whether a walker of `radius` can stand at `p`. */
export function canStand(p: Point, radius: number, o: Obstacles): boolean {
  for (const s of o.segments) if (projectOnSegment(p, s.a, s.b).distance < s.half + radius) return false;
  for (const box of o.boxes) if (circleHitsPolygon(p, radius, box)) return false;
  return true;
}

/** How far `p` is from the nearest wall face or furniture edge; 0 or less inside one. */
export function clearance(p: Point, o: Obstacles): number {
  let best = Number.POSITIVE_INFINITY;
  for (const s of o.segments) best = Math.min(best, projectOnSegment(p, s.a, s.b).distance - s.half);
  for (const box of o.boxes) {
    if (pointInPolygon(p, box)) return 0;
    for (let i = 0, j = box.length - 1; i < box.length; j = i++)
      best = Math.min(best, projectOnSegment(p, box[j] as Point, box[i] as Point).distance);
  }
  return best;
}

/** Clear room the walker wants around them; more than this does not make a spot better. */
const ELBOW_ROOM = 0.9;

/**
 * Where to put the walker in a room: on a grid over the room, the spot with the most room around
 * it (up to an arm's length, so not needlessly far from `prefer`), skipping anything inside a
 * wall or furniture. `prefer` (default the room's middle) breaks ties. Null when nothing fits.
 */
export function standingSpot(
  polygon: readonly Point[],
  o: Obstacles,
  radius: number,
  prefer: Point = centroid(polygon),
): Point | null {
  const xs = polygon.map((p) => p.x);
  const ys = polygon.map((p) => p.y);
  const minX = Math.min(...xs);
  const minY = Math.min(...ys);
  const w = Math.max(...xs) - minX;
  const h = Math.max(...ys) - minY;
  const step = Math.max(0.1, Math.sqrt((w * h) / 4000));
  let best: { p: Point; score: number } | null = null;
  for (let y = minY + step / 2; y < minY + h; y += step) {
    for (let x = minX + step / 2; x < minX + w; x += step) {
      const p = { x, y };
      if (!pointInPolygon(p, polygon)) continue;
      const room = clearance(p, o) - radius;
      if (room < 0.05) continue;
      const score = Math.min(room, ELBOW_ROOM) - 0.02 * dist(p, prefer);
      if (!best || score > best.score) best = { p, score };
    }
  }
  return best?.p ?? null;
}

/**
 * Which way to look from `p`: the direction with the longest free view, so the walker starts
 * facing into the room rather than at a wall. Yaw as the player uses it (0 looks towards -y).
 */
export function openYaw(p: Point, o: Obstacles): number {
  let best = { yaw: 0, reach: -1 };
  for (let i = 0; i < 16; i++) {
    const yaw = (i / 16) * Math.PI * 2;
    const dir = { x: -Math.sin(yaw), y: -Math.cos(yaw) };
    let reach = 0;
    while (reach < 10 && canStand({ x: p.x + dir.x * reach, y: p.y + dir.y * reach }, 0.05, o)) reach += 0.1;
    if (reach > best.reach) best = { yaw, reach };
  }
  return best.yaw;
}

function circleHitsPolygon(p: Point, r: number, poly: readonly Point[]): boolean {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const a = poly[i] as Point;
    const b = poly[j] as Point;
    if (projectOnSegment(p, a, b).distance < r) return true;
    if (a.y > p.y !== b.y > p.y && p.x < ((b.x - a.x) * (p.y - a.y)) / (b.y - a.y) + a.x) inside = !inside;
  }
  return inside;
}

/** Moves as far as possible, sliding along whatever is in the way. */
export function slide(from: Point, delta: Point, radius: number, o: Obstacles): Point {
  const full = { x: from.x + delta.x, y: from.y + delta.y };
  // Already stuck (in a wall or a piece of furniture): let the walker step out rather than freeze.
  if (!canStand(from, radius, o) || canStand(full, radius, o)) return full;
  const xOnly = { x: from.x + delta.x, y: from.y };
  if (canStand(xOnly, radius, o)) return xOnly;
  const yOnly = { x: from.x, y: from.y + delta.y };
  if (canStand(yOnly, radius, o)) return yOnly;
  return from;
}
