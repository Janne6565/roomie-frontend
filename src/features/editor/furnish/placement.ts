import { bedAt, isMattress, mattressSizeFor, restOnBed } from "@/domain/beds";
import { genericItem } from "@/domain/catalogue";
import { normaliseRotation, snapToWall } from "@/domain/furnish";
import type { Item, ItemSource, Plan, Point } from "@/domain/types";
import { ikeaReady } from "./ikea";
import { polyReady } from "./polyPizza";

/** A new item from the armed catalogue entry, centred on `at`. */
export function itemFor(
  placing: { source: ItemSource; id: string },
  at: Point,
  name: (id: string) => string,
): Omit<Item, "id"> | null {
  if (placing.source === "generic") {
    const g = genericItem(placing.id);
    if (!g) return null;
    return {
      source: "generic",
      type: g.id,
      name: name(g.id),
      x: at.x,
      y: at.y,
      rotation: 0,
      width: g.width,
      depth: g.depth,
      height: g.height,
      elevation: g.elevation ?? 0,
      color: g.color,
      material: g.material,
      locked: false,
    };
  }
  if (placing.source === "polypizza") {
    const m = polyReady(placing.id);
    if (!m) return null;
    return {
      source: "polypizza",
      type: m.id,
      name: m.title,
      x: at.x,
      y: at.y,
      rotation: 0,
      width: m.width,
      depth: m.depth,
      height: m.height,
      elevation: m.elevation,
      color: "#D8CDBB",
      material: "",
      locked: false,
      modelPath: m.modelUrl,
      shape: m.shape ?? undefined,
      imageUrl: m.imageUrl ?? undefined,
      credit: m.credit,
    };
  }
  const p = ikeaReady(placing.id);
  if (!p) return null;
  return {
    source: "ikea",
    type: p.itemNo,
    name: p.name,
    x: at.x,
    y: at.y,
    rotation: 0,
    width: p.width,
    depth: p.depth,
    height: p.height,
    elevation: p.elevation,
    color: p.color,
    material: "",
    locked: false,
    modelPath: p.modelPath ?? undefined,
    shape: p.shape ?? undefined,
    imageUrl: p.imageUrl ?? undefined,
  };
}

type Settling = Pick<
  Item,
  "source" | "type" | "shape" | "modelPath" | "x" | "y" | "width" | "depth" | "rotation" | "elevation"
>;

/**
 * Rounds to the centimetre and, when enabled, pulls the item flush against a nearby wall. A
 * mattress instead lies down on the bed under it, or on the floor off any bed. `selfId` is the
 * item being moved, so it is not taken for its own bed.
 */
export function settle<T extends Settling>(
  plan: Plan,
  item: T,
  snapWalls: boolean,
  free: boolean,
  selfId?: string,
): T {
  const cm = (v: number) => Math.round(v * 100) / 100;
  if (!free && isMattress(item)) {
    const rested = restOnBed(plan, item, selfId);
    if (rested && rested.elevation > 0) return rested;
  }
  if (snapWalls && !free) {
    const s = snapToWall(plan, item);
    if (s) return { ...item, x: cm(s.x), y: cm(s.y), rotation: normaliseRotation(s.rotation) };
  }
  return { ...item, x: cm(item.x), y: cm(item.y), ...(isMattress(item) && !free ? { elevation: 0 } : {}) };
}

/** A new mattress dropped on a bed takes the bed's mattress size. */
export function fitToBed<T extends Settling>(plan: Plan, item: T): T {
  if (!isMattress(item)) return item;
  const bed = bedAt(plan, item);
  return bed ? { ...item, ...mattressSizeFor(bed), rotation: bed.rotation } : item;
}
