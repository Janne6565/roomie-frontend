import type { Corner, Plan, Point, Wall } from "./types";

export const EPS = 1e-9;

export const dist = (p: Point, q: Point): number => Math.hypot(q.x - p.x, q.y - p.y);
export const lerp = (p: Point, q: Point, t: number): Point => ({
  x: p.x + (q.x - p.x) * t,
  y: p.y + (q.y - p.y) * t,
});

export function cornerMap(plan: Plan): Map<string, Corner> {
  return new Map(plan.corners.map((c) => [c.id, c]));
}

/** Arc parameters of a curved wall, or null for a straight one. */
export interface Arc {
  readonly cx: number;
  readonly cy: number;
  readonly r: number;
  readonly start: number;
  /** Signed sweep in radians from `start` to the far end. */
  readonly sweep: number;
}

/** Unit left normal of the chord a→b. */
export function leftNormal(a: Point, b: Point): Point {
  const len = dist(a, b) || 1;
  return { x: -(b.y - a.y) / len, y: (b.x - a.x) / len };
}

export function arcOf(a: Point, b: Point, bulge: number): Arc | null {
  const c = dist(a, b);
  if (Math.abs(bulge) < 1e-4 || c < EPS) return null;
  const s = Math.abs(bulge);
  const r = (c * c) / (8 * s) + s / 2;
  const n = leftNormal(a, b);
  const sign = Math.sign(bulge);
  const mid = lerp(a, b, 0.5);
  // The centre sits on the normal through the chord's middle, on the far side from the bulge.
  const cx = mid.x + n.x * sign * (s - r);
  const cy = mid.y + n.y * sign * (s - r);
  const start = Math.atan2(a.y - cy, a.x - cx);
  const sweepMagnitude = 4 * Math.atan((2 * s) / c);
  // The arc passes through the bulge point, which sits exactly half way along it; the sign of
  // the angle from the start to there is the direction of travel.
  const peak = { x: mid.x + n.x * bulge, y: mid.y + n.y * bulge };
  const half = wrapAngle(Math.atan2(peak.y - cy, peak.x - cx) - start);
  const sweep = Math.sign(half || 1) * sweepMagnitude;
  return { cx, cy, r, start, sweep };
}

/** Into (-π, π]. */
function wrapAngle(angle: number): number {
  const full = Math.PI * 2;
  let a = ((angle % full) + full) % full;
  if (a > Math.PI) a -= full;
  return a;
}

/** A point along the wall's centre line; t=0 at a, t=1 at b. Follows the curve. */
export function pointOnWall(a: Point, b: Point, bulge: number, t: number): Point {
  const arc = arcOf(a, b, bulge);
  if (!arc) return lerp(a, b, t);
  const angle = arc.start + arc.sweep * t;
  return { x: arc.cx + Math.cos(angle) * arc.r, y: arc.cy + Math.sin(angle) * arc.r };
}

/** Unit tangent at t, pointing from a towards b. */
export function tangentOnWall(a: Point, b: Point, bulge: number, t: number): Point {
  const arc = arcOf(a, b, bulge);
  if (!arc) {
    const len = dist(a, b) || 1;
    return { x: (b.x - a.x) / len, y: (b.y - a.y) / len };
  }
  const angle = arc.start + arc.sweep * t;
  const dir = Math.sign(arc.sweep);
  return { x: -Math.sin(angle) * dir, y: Math.cos(angle) * dir };
}

export function wallLength(a: Point, b: Point, bulge: number): number {
  const arc = arcOf(a, b, bulge);
  return arc ? Math.abs(arc.sweep) * arc.r : dist(a, b);
}

/** The centre line as a polyline; straight walls give their two ends. */
export function wallPolyline(a: Point, b: Point, bulge: number, segments = 24): Point[] {
  if (!arcOf(a, b, bulge)) return [a, b];
  return Array.from({ length: segments + 1 }, (_, i) => pointOnWall(a, b, bulge, i / segments));
}

export function wallEnds(plan: Plan, wall: Wall): [Point, Point] | null {
  const corners = cornerMap(plan);
  const a = corners.get(wall.a);
  const b = corners.get(wall.b);
  return a && b ? [a, b] : null;
}

/** Closest point on a segment, with its parameter. */
export function projectOnSegment(
  p: Point,
  a: Point,
  b: Point,
): { point: Point; t: number; distance: number } {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const lengthSq = dx * dx + dy * dy;
  const t = lengthSq < EPS ? 0 : Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / lengthSq));
  const point = { x: a.x + dx * t, y: a.y + dy * t };
  return { point, t, distance: dist(p, point) };
}

/** Closest point on a (possibly curved) wall, t measured along its length. */
export function projectOnWall(
  p: Point,
  a: Point,
  b: Point,
  bulge: number,
): { point: Point; t: number; distance: number } {
  const line = wallPolyline(a, b, bulge, 48);
  let best = { point: a, t: 0, distance: Number.POSITIVE_INFINITY };
  const steps = line.length - 1;
  for (let i = 0; i < steps; i++) {
    const hit = projectOnSegment(p, line[i] as Point, line[i + 1] as Point);
    if (hit.distance < best.distance)
      best = { point: hit.point, t: (i + hit.t) / steps, distance: hit.distance };
  }
  return best;
}

/** Shoelace; positive for clockwise polygons in y-down coordinates. */
export function signedArea(points: readonly Point[]): number {
  let sum = 0;
  for (let i = 0; i < points.length; i++) {
    const p = points[i] as Point;
    const q = points[(i + 1) % points.length] as Point;
    sum += p.x * q.y - q.x * p.y;
  }
  return sum / 2;
}

export function pointInPolygon(p: Point, polygon: readonly Point[]): boolean {
  let inside = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const a = polygon[i] as Point;
    const b = polygon[j] as Point;
    if (a.y > p.y !== b.y > p.y && p.x < ((b.x - a.x) * (p.y - a.y)) / (b.y - a.y) + a.x) inside = !inside;
  }
  return inside;
}

export function centroid(polygon: readonly Point[]): Point {
  const area = signedArea(polygon);
  if (Math.abs(area) < EPS) {
    const n = polygon.length || 1;
    return { x: polygon.reduce((s, p) => s + p.x, 0) / n, y: polygon.reduce((s, p) => s + p.y, 0) / n };
  }
  let cx = 0;
  let cy = 0;
  for (let i = 0; i < polygon.length; i++) {
    const p = polygon[i] as Point;
    const q = polygon[(i + 1) % polygon.length] as Point;
    const f = p.x * q.y - q.x * p.y;
    cx += (p.x + q.x) * f;
    cy += (p.y + q.y) * f;
  }
  return { x: cx / (6 * area), y: cy / (6 * area) };
}

/** A point guaranteed inside the polygon: the centroid if it is, else a scanline midpoint. */
export function interiorPoint(polygon: readonly Point[]): Point {
  const c = centroid(polygon);
  if (pointInPolygon(c, polygon)) return c;
  const xs: number[] = [];
  for (let i = 0; i < polygon.length; i++) {
    const a = polygon[i] as Point;
    const b = polygon[(i + 1) % polygon.length] as Point;
    if (a.y > c.y !== b.y > c.y) xs.push(a.x + ((c.y - a.y) * (b.x - a.x)) / (b.y - a.y));
  }
  xs.sort((m, n) => m - n);
  let widest = { from: c.x, to: c.x };
  for (let i = 0; i + 1 < xs.length; i += 2) {
    const from = xs[i] as number;
    const to = xs[i + 1] as number;
    if (to - from > widest.to - widest.from) widest = { from, to };
  }
  return { x: (widest.from + widest.to) / 2, y: c.y };
}

/** Rotates p around origin by `degrees` (clockwise on screen). */
export function rotate(p: Point, degrees: number, origin: Point = { x: 0, y: 0 }): Point {
  const r = (degrees * Math.PI) / 180;
  const dx = p.x - origin.x;
  const dy = p.y - origin.y;
  return {
    x: origin.x + dx * Math.cos(r) - dy * Math.sin(r),
    y: origin.y + dx * Math.sin(r) + dy * Math.cos(r),
  };
}

/** Rounds to a multiple of `step`, then to µm so 0.1 steps give 1.2 rather than 1.2000000000000002. */
export const snap = (value: number, step: number): number =>
  Math.round(Math.round(value / step) * step * 1e6) / 1e6;
