import { itemShape } from "./catalogue";
import { normaliseRotation } from "./furnish";
import { rotate } from "./geometry";
import type { Item, Plan, Point } from "./types";

type Placed = Pick<
  Item,
  "source" | "type" | "shape" | "modelPath" | "x" | "y" | "width" | "depth" | "rotation" | "elevation"
>;

/** Top of the slats of a drawn bed frame (genericParts' frame box). */
export const PROCEDURAL_DECK = 0.32;
/**
 * Top of the slats of a downloaded bed model. Models only tell their outer size, so this is a
 * typical frame's height; the mattress's elevation can be corrected in the side panel.
 */
export const MODEL_DECK = 0.25;
/** The headboard of a drawn bed frame, which a mattress stays in front of. */
const HEADBOARD = 0.07;

export const isBed = (item: Pick<Item, "source" | "type" | "shape">) => itemShape(item) === "bed";
export const isMattress = (item: Pick<Item, "source" | "type" | "shape">) => itemShape(item) === "mattress";

/** Drawn from its shape rather than a downloaded model. */
const isProcedural = (bed: Pick<Item, "source" | "modelPath">) => bed.source === "generic" || !bed.modelPath;

/** Height above the floor a mattress lies at on this bed. */
export function deckHeight(bed: Pick<Item, "source" | "modelPath" | "elevation">): number {
  return bed.elevation + (isProcedural(bed) ? PROCEDURAL_DECK : MODEL_DECK);
}

function inside(bed: Placed, p: Point): boolean {
  const local = rotate(p, -bed.rotation, bed);
  return Math.abs(local.x - bed.x) <= bed.width / 2 && Math.abs(local.y - bed.y) <= bed.depth / 2;
}

/** The bed whose footprint holds the point, the last placed when beds overlap. */
export function bedAt(plan: Plan, p: Point, exceptId?: string): Item | undefined {
  return [...plan.items].reverse().find((i) => i.id !== exceptId && isBed(i) && inside(i, p));
}

/** Whether the mattress lies on this bed rather than standing on the floor next to or under it. */
export function restsOn(mattress: Placed, bed: Placed): boolean {
  return isMattress(mattress) && mattress.elevation > bed.elevation + 0.01 && inside(bed, mattress);
}

/** The mattresses lying on a bed. */
export function mattressesOn(plan: Plan, bed: Item): Item[] {
  return plan.items.filter((i) => i.id !== bed.id && restsOn(i, bed));
}

/**
 * The size a new mattress takes when it is dropped on this bed. A drawn frame is exactly as big
 * as its mattress plus the headboard and a rim; a model is measured around the outside of its
 * frame, so its mattress is rounded down to the usual 10 cm steps (a 156 cm MALM takes a 140).
 */
export function mattressSizeFor(bed: Pick<Item, "source" | "modelPath" | "width" | "depth">): {
  width: number;
  depth: number;
} {
  const cm = (v: number) => Math.round(v * 100) / 100;
  if (isProcedural(bed)) return { width: cm(bed.width - 0.06), depth: cm(bed.depth - 0.1) };
  const step = (v: number) => Math.max(0.6, Math.floor(cm(v) * 10 + 1e-6) / 10);
  return { width: step(bed.width - 0.12), depth: Math.min(2.2, step(bed.depth - 0.08)) };
}

/**
 * Lays a mattress on the bed under its centre: turned to the bed (by whole quarter turns, so it
 * keeps whichever way round it was), kept within the frame and lifted onto the slats. One that
 * already lay on that bed keeps its height, so a corrected elevation survives being nudged.
 * Off any bed it goes back to the floor. Null when the item is not a mattress.
 */
export function restOnBed<T extends Placed>(plan: Plan, item: T, selfId?: string): T | null {
  if (!isMattress(item)) return null;
  const bed = bedAt(plan, item, selfId);
  if (!bed) return { ...item, elevation: 0 };
  const quarter = Math.round((item.rotation - bed.rotation) / 90);
  const rotation = normaliseRotation(bed.rotation + quarter * 90);
  const across = quarter % 2 !== 0;
  const halfW = (across ? item.depth : item.width) / 2;
  const halfD = (across ? item.width : item.depth) / 2;
  const back = isProcedural(bed) ? HEADBOARD : 0;
  const local = rotate(item, -bed.rotation, bed);
  const clamp = (v: number, lo: number, hi: number) =>
    lo > hi ? (lo + hi) / 2 : Math.min(hi, Math.max(lo, v));
  const lx = clamp(local.x, bed.x - bed.width / 2 + halfW, bed.x + bed.width / 2 - halfW);
  const ly = clamp(local.y, bed.y - bed.depth / 2 + back + halfD, bed.y + bed.depth / 2 - halfD);
  const at = rotate({ x: lx, y: ly }, bed.rotation, bed);
  const cm = (v: number) => Math.round(v * 100) / 100;
  const deck = deckHeight(bed);
  const already = selfId ? plan.items.find((i) => i.id === selfId) : undefined;
  const elevation = already && restsOn(already, bed) ? already.elevation : deck;
  return { ...item, x: cm(at.x), y: cm(at.y), rotation, elevation };
}

/**
 * Moves the mattresses lying on a bed along with it: the same shift, turn and lift, so moving,
 * turning or raising a bed never leaves its mattress floating behind.
 */
export function carryMattresses(plan: Plan, before: Item, after: Item): Plan {
  const turn = after.rotation - before.rotation;
  const lift = after.elevation - before.elevation;
  if (after.x === before.x && after.y === before.y && turn === 0 && lift === 0) return plan;
  const riding = new Set(mattressesOn(plan, before).map((m) => m.id));
  if (riding.size === 0) return plan;
  const cm = (v: number) => Math.round(v * 100) / 100;
  return {
    ...plan,
    items: plan.items.map((m) => {
      if (!riding.has(m.id)) return m;
      const turned = rotate(m, turn, before);
      return {
        ...m,
        x: cm(turned.x + after.x - before.x),
        y: cm(turned.y + after.y - before.y),
        rotation: normaliseRotation(m.rotation + turn),
        elevation: cm(m.elevation + lift),
      };
    }),
  };
}

/** Mattresses left behind by a deleted bed fall to the floor. */
export function dropMattresses(plan: Plan, bed: Item): Plan {
  const riding = new Set(mattressesOn(plan, bed).map((m) => m.id));
  if (riding.size === 0) return plan;
  return { ...plan, items: plan.items.map((m) => (riding.has(m.id) ? { ...m, elevation: 0 } : m)) };
}

/** Beds with a mattress lying on them: drawn as a bare frame so the two do not overlap. */
export function bedsWithMattress(items: readonly Item[]): Set<string> {
  const plan = { items } as Pick<Plan, "items"> as Plan;
  return new Set(items.filter((b) => isBed(b) && mattressesOn(plan, b).length > 0).map((b) => b.id));
}

/** A mattress and the bed it lies on are meant to share their footprint. */
export function stackedOnBed(a: Item, b: Item): boolean {
  return (isBed(a) && restsOn(b, a)) || (isBed(b) && restsOn(a, b));
}
