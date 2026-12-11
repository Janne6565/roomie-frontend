import { carryMattresses, dropMattresses, isBed } from "./beds";
import { cornerMap, dist, pointInPolygon, pointOnWall, projectOnWall } from "./geometry";
import { newId } from "./ids";
import { detectRooms } from "./rooms";
import type { Corner, Item, Opening, OpeningKind, Plan, Point, RoomMeta, Wall } from "./types";

export const DEFAULT_THICKNESS = 0.12;
export const EXTERIOR_THICKNESS = 0.24;

export const OPENING_DEFAULTS: Record<OpeningKind, Pick<Opening, "width" | "height" | "sill">> = {
  door: { width: 0.9, height: 2.1, sill: 0 },
  window: { width: 1.2, height: 1.3, sill: 0.9 },
  opening: { width: 1.0, height: 2.1, sill: 0 },
};

/**
 * Finds or makes the corner a click at `p` means: an existing corner within `tolerance`, else a
 * new corner on a wall within `tolerance` (splitting that wall), else a free-standing new corner.
 */
export function cornerAt(plan: Plan, p: Point, tolerance: number): { plan: Plan; cornerId: string } {
  const near = nearestCorner(plan, p, tolerance);
  if (near) return { plan, cornerId: near.id };
  const onWall = nearestWall(plan, p, tolerance);
  if (onWall) {
    const split = splitWall(plan, onWall.wall.id, onWall.t);
    if (split) return split;
  }
  const corner: Corner = { id: newId("c"), x: p.x, y: p.y };
  return { plan: { ...plan, corners: [...plan.corners, corner] }, cornerId: corner.id };
}

export function nearestCorner(plan: Plan, p: Point, tolerance: number, exclude?: string): Corner | undefined {
  let best: Corner | undefined;
  let bestDistance = tolerance;
  for (const c of plan.corners) {
    if (c.id === exclude) continue;
    const d = dist(c, p);
    if (d <= bestDistance) {
      best = c;
      bestDistance = d;
    }
  }
  return best;
}

export function nearestWall(
  plan: Plan,
  p: Point,
  tolerance: number,
  excludeCorner?: string,
): { wall: Wall; t: number; point: Point; distance: number } | undefined {
  const corners = cornerMap(plan);
  let best: { wall: Wall; t: number; point: Point; distance: number } | undefined;
  for (const wall of plan.walls) {
    if (excludeCorner && (wall.a === excludeCorner || wall.b === excludeCorner)) continue;
    const a = corners.get(wall.a);
    const b = corners.get(wall.b);
    if (!a || !b) continue;
    const hit = projectOnWall(p, a, b, wall.bulge);
    const reach = tolerance + wall.thickness / 2;
    if (hit.distance <= reach && (!best || hit.distance < best.distance)) best = { wall, ...hit };
  }
  return best;
}

export function addWall(
  plan: Plan,
  a: string,
  b: string,
  thickness = DEFAULT_THICKNESS,
): { plan: Plan; wallId: string | null } {
  if (a === b) return { plan, wallId: null };
  const duplicate = plan.walls.find((w) => (w.a === a && w.b === b) || (w.a === b && w.b === a));
  if (duplicate) return { plan, wallId: duplicate.id };
  const wall: Wall = {
    id: newId("w"),
    a,
    b,
    thickness,
    height: null,
    bulge: 0,
    exterior: thickness >= EXTERIOR_THICKNESS,
    lockedLength: null,
  };
  return { plan: { ...plan, walls: [...plan.walls, wall] }, wallId: wall.id };
}

/** Splits a wall at t into two, keeping each opening on the half it sits on. Straightens curves. */
export function splitWall(plan: Plan, wallId: string, t: number): { plan: Plan; cornerId: string } | null {
  const wall = plan.walls.find((w) => w.id === wallId);
  const corners = cornerMap(plan);
  const a = wall && corners.get(wall.a);
  const b = wall && corners.get(wall.b);
  if (!wall || !a || !b || t <= 0.01 || t >= 0.99) return null;
  const at = pointOnWall(a, b, wall.bulge, t);
  const corner: Corner = { id: newId("c"), x: at.x, y: at.y };
  const first: Wall = { ...wall, id: newId("w"), b: corner.id, bulge: 0, lockedLength: null };
  const second: Wall = { ...wall, id: newId("w"), a: corner.id, bulge: 0, lockedLength: null };
  const openings = plan.openings.map((o) => {
    if (o.wallId !== wallId) return o;
    return o.t < t
      ? { ...o, wallId: first.id, t: o.t / t }
      : { ...o, wallId: second.id, t: (o.t - t) / (1 - t) };
  });
  return {
    plan: {
      ...plan,
      corners: [...plan.corners, corner],
      walls: [...plan.walls.filter((w) => w.id !== wallId), first, second],
      openings,
    },
    cornerId: corner.id,
  };
}

export function moveCorner(plan: Plan, cornerId: string, p: Point): Plan {
  return { ...plan, corners: plan.corners.map((c) => (c.id === cornerId ? { ...c, x: p.x, y: p.y } : c)) };
}

/** Folds `from` into `into`: every wall that ended at `from` ends at `into`; zero-length walls go. */
export function mergeCorners(plan: Plan, from: string, into: string): Plan {
  if (from === into) return plan;
  const walls = plan.walls
    .map((w) => ({ ...w, a: w.a === from ? into : w.a, b: w.b === from ? into : w.b }))
    .filter((w) => w.a !== w.b)
    .filter(
      (w, i, all) => all.findIndex((o) => (o.a === w.a && o.b === w.b) || (o.a === w.b && o.b === w.a)) === i,
    );
  const wallIds = new Set(walls.map((w) => w.id));
  return {
    ...plan,
    corners: plan.corners.filter((c) => c.id !== from),
    walls,
    openings: plan.openings.filter((o) => wallIds.has(o.wallId)),
  };
}

export function updateWall(plan: Plan, wallId: string, patch: Partial<Omit<Wall, "id" | "a" | "b">>): Plan {
  return { ...plan, walls: plan.walls.map((w) => (w.id === wallId ? { ...w, ...patch } : w)) };
}

/** Sets a straight wall's length by moving corner b along the wall. */
export function setWallLength(plan: Plan, wallId: string, length: number): Plan {
  const wall = plan.walls.find((w) => w.id === wallId);
  const corners = cornerMap(plan);
  const a = wall && corners.get(wall.a);
  const b = wall && corners.get(wall.b);
  if (!wall || !a || !b || length <= 0) return plan;
  const current = dist(a, b) || 1;
  return moveCorner(plan, wall.b, {
    x: a.x + ((b.x - a.x) / current) * length,
    y: a.y + ((b.y - a.y) / current) * length,
  });
}

export function deleteWall(plan: Plan, wallId: string): Plan {
  const walls = plan.walls.filter((w) => w.id !== wallId);
  const used = new Set(walls.flatMap((w) => [w.a, w.b]));
  return {
    ...plan,
    walls,
    corners: plan.corners.filter((c) => used.has(c.id)),
    openings: plan.openings.filter((o) => o.wallId !== wallId),
  };
}

export function deleteCorner(plan: Plan, cornerId: string): Plan {
  let next: Plan = { ...plan, corners: plan.corners.filter((c) => c.id !== cornerId) };
  for (const w of plan.walls) if (w.a === cornerId || w.b === cornerId) next = deleteWall(next, w.id);
  return next;
}

/** A closed rectangle of four walls between two opposite corners, joining walls it touches. */
export function addRoomRectangle(plan: Plan, p: Point, q: Point, thickness: number, tolerance: number): Plan {
  if (Math.abs(p.x - q.x) < 0.3 || Math.abs(p.y - q.y) < 0.3) return plan;
  const points = [p, { x: q.x, y: p.y }, q, { x: p.x, y: q.y }];
  let next = plan;
  const ids: string[] = [];
  for (const point of points) {
    const found = cornerAt(next, point, tolerance);
    next = found.plan;
    ids.push(found.cornerId);
  }
  for (let i = 0; i < 4; i++)
    next = addWall(next, ids[i] as string, ids[(i + 1) % 4] as string, thickness).plan;
  return next;
}

export function addOpening(
  plan: Plan,
  wallId: string,
  t: number,
  kind: OpeningKind,
  width: number = OPENING_DEFAULTS[kind].width,
): { plan: Plan; openingId: string } {
  const opening: Opening = {
    id: newId("o"),
    wallId,
    kind,
    t,
    hinge: "a",
    swing: "left",
    ...OPENING_DEFAULTS[kind],
    width,
  };
  return { plan: { ...plan, openings: [...plan.openings, opening] }, openingId: opening.id };
}

export function updateOpening(plan: Plan, id: string, patch: Partial<Omit<Opening, "id">>): Plan {
  return { ...plan, openings: plan.openings.map((o) => (o.id === id ? { ...o, ...patch } : o)) };
}

export function deleteOpening(plan: Plan, id: string): Plan {
  return { ...plan, openings: plan.openings.filter((o) => o.id !== id) };
}

export function addItem(plan: Plan, item: Omit<Item, "id">): { plan: Plan; itemId: string } {
  const created: Item = { ...item, id: newId("i") };
  return { plan: { ...plan, items: [...plan.items, created] }, itemId: created.id };
}

/** Changes one item; a bed takes the mattresses lying on it along. */
export function updateItem(plan: Plan, id: string, patch: Partial<Omit<Item, "id">>): Plan {
  const before = plan.items.find((i) => i.id === id);
  const next = { ...plan, items: plan.items.map((i) => (i.id === id ? { ...i, ...patch } : i)) };
  if (!before || !isBed(before)) return next;
  return carryMattresses(next, before, { ...before, ...patch });
}

export function deleteItem(plan: Plan, id: string): Plan {
  const item = plan.items.find((i) => i.id === id);
  const next = item && isBed(item) ? dropMattresses(plan, item) : plan;
  return { ...next, items: next.items.filter((i) => i.id !== id) };
}

export function duplicateItem(plan: Plan, id: string): { plan: Plan; itemId: string | null } {
  const item = plan.items.find((i) => i.id === id);
  if (!item) return { plan, itemId: null };
  const { id: _, ...rest } = item;
  return addItem(plan, { ...rest, x: item.x + 0.3, y: item.y + 0.3 });
}

/** Names, re-floors or re-weights the room around `at`, creating its meta anchor on first edit. */
export function updateRoom(
  plan: Plan,
  at: Point,
  patch: Partial<Pick<RoomMeta, "name" | "floor" | "countedShare">>,
): Plan {
  const room = detectRooms(plan).find((r) => pointInPolygon(at, r.polygon));
  if (!room) return plan;
  if (room.meta) {
    const metaId = room.meta.id;
    return { ...plan, rooms: plan.rooms.map((m) => (m.id === metaId ? { ...m, ...patch } : m)) };
  }
  const meta: RoomMeta = {
    id: newId("r"),
    x: room.label.x,
    y: room.label.y,
    name: room.name,
    floor: room.floor,
    ...patch,
  };
  return { ...plan, rooms: [...plan.rooms, meta] };
}

/** Moves the whole plan so its walls start near the origin; keeps numbers readable. */
export function bounds(plan: Plan): { minX: number; minY: number; maxX: number; maxY: number } | null {
  const xs: number[] = [];
  const ys: number[] = [];
  for (const c of plan.corners) {
    xs.push(c.x);
    ys.push(c.y);
  }
  for (const i of plan.items) {
    xs.push(i.x);
    ys.push(i.y);
  }
  if (xs.length === 0) return null;
  return { minX: Math.min(...xs), minY: Math.min(...ys), maxX: Math.max(...xs), maxY: Math.max(...ys) };
}
