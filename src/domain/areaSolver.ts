import { cornerMap, dist } from "./geometry";
import { detectRooms, totalArea } from "./rooms";
import type { Corner, Plan, Point } from "./types";

export interface AreaSolution {
  readonly plan: Plan;
  /** Uniform factor the free walls ended up scaled by, relative to the sketch. */
  readonly scale: number;
  readonly area: number;
  readonly adjustedWalls: number;
  /** False when the locked lengths and the area cannot both hold; the result is the closest fit. */
  readonly exact: boolean;
}

const ITERATIONS = 400;
const TOLERANCE = 1e-4;

/**
 * Area mode: the user sketched the shape without knowing lengths, then typed the total area and
 * maybe a few lengths they do know. We look for corner positions that keep every wall's direction,
 * hit the locked lengths exactly and the total area as closely as possible.
 *
 * Position-based relaxation, three projections per round: pull each locked wall to its length
 * along itself, turn every wall back to its sketched direction, and scale everything about the
 * centroid to fix the area (uniform scaling keeps directions). Repeated, the free walls absorb
 * what the locked ones and the area demand while the shape stays the one that was sketched.
 */
export function solveForArea(plan: Plan, targetArea: number): AreaSolution | null {
  const rooms = detectRooms(plan);
  const sketched = totalArea(rooms);
  if (sketched <= 0 || targetArea <= 0) return null;

  const positions = new Map<string, Point>(plan.corners.map((c) => [c.id, { x: c.x, y: c.y }]));
  const locked = plan.walls.filter((w) => w.lockedLength !== null && w.lockedLength > 0);
  const original = cornerMap(plan);

  const areaOf = (): number =>
    totalArea(detectRooms({ ...plan, corners: [...positions].map(([id, p]) => ({ id, ...p })) }));

  scaleAbout(positions, Math.sqrt(targetArea / sketched));
  let area = areaOf();
  for (let i = 0; i < ITERATIONS && locked.length > 0; i++) {
    let moved = 0;
    for (const wall of locked) {
      const a = positions.get(wall.a);
      const b = positions.get(wall.b);
      if (!a || !b) continue;
      const length = dist(a, b);
      const target = wall.lockedLength as number;
      if (length < 1e-9) continue;
      const delta = (target - length) / 2;
      const ux = (b.x - a.x) / length;
      const uy = (b.y - a.y) / length;
      positions.set(wall.a, { x: a.x - ux * delta, y: a.y - uy * delta });
      positions.set(wall.b, { x: b.x + ux * delta, y: b.y + uy * delta });
      moved = Math.max(moved, Math.abs(delta));
    }
    restoreDirections(plan, original, positions);
    area = areaOf();
    if (area > 0) scaleAbout(positions, Math.sqrt(targetArea / area));
    area = areaOf();
    if (moved < TOLERANCE && Math.abs(area - targetArea) / targetArea < TOLERANCE) break;
  }

  const lockedOk = locked.every((w) => {
    const a = positions.get(w.a);
    const b = positions.get(w.b);
    return a && b && Math.abs(dist(a, b) - (w.lockedLength as number)) < 0.005;
  });
  const corners: Corner[] = plan.corners.map((c) => ({ ...c, ...(positions.get(c.id) as Point) }));
  const scale = Math.sqrt(areaOf() / sketched);
  const adjustedWalls = plan.walls.filter((w) => {
    const a0 = original.get(w.a);
    const b0 = original.get(w.b);
    const a1 = positions.get(w.a);
    const b1 = positions.get(w.b);
    return a0 && b0 && a1 && b1 && Math.abs(dist(a0, b0) - dist(a1, b1)) > 0.005;
  }).length;
  return {
    plan: { ...plan, corners },
    scale,
    area,
    adjustedWalls,
    exact: lockedOk && Math.abs(area - targetArea) / targetArea < 0.002,
  };
}

function scaleAbout(positions: Map<string, Point>, factor: number): void {
  const c = centre([...positions.values()]);
  for (const [id, p] of positions)
    positions.set(id, { x: c.x + (p.x - c.x) * factor, y: c.y + (p.y - c.y) * factor });
}

/** Rotates every wall back onto its sketched direction, moving both ends by half the error. */
function restoreDirections(plan: Plan, original: Map<string, Corner>, positions: Map<string, Point>): void {
  for (const wall of plan.walls) {
    const a0 = original.get(wall.a);
    const b0 = original.get(wall.b);
    const a = positions.get(wall.a);
    const b = positions.get(wall.b);
    if (!a0 || !b0 || !a || !b) continue;
    const length0 = dist(a0, b0);
    if (length0 < 1e-9) continue;
    const dx = (b0.x - a0.x) / length0;
    const dy = (b0.y - a0.y) / length0;
    const vx = b.x - a.x;
    const vy = b.y - a.y;
    const along = vx * dx + vy * dy;
    const ex = (vx - dx * along) / 2;
    const ey = (vy - dy * along) / 2;
    positions.set(wall.a, { x: a.x + ex, y: a.y + ey });
    positions.set(wall.b, { x: b.x - ex, y: b.y - ey });
  }
}

function centre(points: Point[]): Point {
  const n = points.length || 1;
  return { x: points.reduce((s, p) => s + p.x, 0) / n, y: points.reduce((s, p) => s + p.y, 0) / n };
}
