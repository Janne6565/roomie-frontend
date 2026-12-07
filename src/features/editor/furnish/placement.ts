import { genericItem } from "@/domain/catalogue";
import { normaliseRotation, snapToWall } from "@/domain/furnish";
import type { Item, Plan, Point } from "@/domain/types";
import { ikeaReady } from "./ikea";

/** A new item from the armed catalogue entry, centred on `at`. */
export function itemFor(
  placing: { source: "generic" | "ikea"; id: string },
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

/** Rounds to the centimetre and, when enabled, pulls the item flush against a nearby wall. */
export function settle<T extends Pick<Item, "x" | "y" | "width" | "depth" | "rotation">>(
  plan: Plan,
  item: T,
  snapWalls: boolean,
  free: boolean,
): T {
  const cm = (v: number) => Math.round(v * 100) / 100;
  if (snapWalls && !free) {
    const s = snapToWall(plan, item);
    if (s) return { ...item, x: cm(s.x), y: cm(s.y), rotation: normaliseRotation(s.rotation) };
  }
  return { ...item, x: cm(item.x), y: cm(item.y) };
}
