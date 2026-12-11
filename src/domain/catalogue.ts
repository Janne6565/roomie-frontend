import type { IconName } from "@/components/Icon";

export type CategoryId =
  | "seating"
  | "beds"
  | "tables"
  | "storage"
  | "rugs"
  | "lighting"
  | "kitchen"
  | "bath"
  | "decor";

export const CATEGORIES: readonly { id: CategoryId; icon: IconName }[] = [
  { id: "seating", icon: "sofa" },
  { id: "beds", icon: "bed" },
  { id: "tables", icon: "table" },
  { id: "storage", icon: "storage" },
  { id: "rugs", icon: "rug" },
  { id: "lighting", icon: "lamp" },
  { id: "kitchen", icon: "kitchen" },
  { id: "bath", icon: "bath" },
  { id: "decor", icon: "plant" },
];

/**
 * How a generic item is drawn in 3D. Each shape is a small procedural model that is rebuilt from
 * the item's width, depth and height, so it stretches sensibly: a wider sofa gets more seat
 * cushions, a taller shelf more boards, rather than everything being scaled.
 */
export type Shape =
  | "sofa"
  | "cornerSofa"
  | "armchair"
  | "chair"
  | "stool"
  | "bench"
  | "bed"
  | "mattress"
  | "table"
  | "roundTable"
  | "desk"
  | "shelf"
  | "wardrobe"
  | "sideboard"
  | "rug"
  | "roundRug"
  | "floorLamp"
  | "pendant"
  | "counter"
  | "fridge"
  | "stove"
  | "sink"
  | "bathtub"
  | "shower"
  | "toilet"
  | "washbasin"
  | "plant"
  | "tv";

export interface GenericItem {
  readonly id: string;
  readonly category: CategoryId;
  readonly shape: Shape;
  readonly width: number;
  readonly depth: number;
  readonly height: number;
  readonly minWidth: number;
  readonly maxWidth: number;
  readonly color: string;
  readonly material: string;
  /** Rugs lie under everything and do not count as obstacles in Walk. */
  readonly flat?: boolean;
  readonly elevation?: number;
}

const item = (
  id: string,
  category: CategoryId,
  shape: Shape,
  [width, depth, height]: [number, number, number],
  [minWidth, maxWidth]: [number, number],
  color: string,
  material: string,
  extra: Partial<GenericItem> = {},
): GenericItem => ({
  id,
  category,
  shape,
  width,
  depth,
  height,
  minWidth,
  maxWidth,
  color,
  material,
  ...extra,
});

export const GENERIC_ITEMS: readonly GenericItem[] = [
  item("sofa", "seating", "sofa", [2.2, 0.95, 0.82], [1.4, 3.2], "#D8CDBB", "linen"),
  item("cornerSofa", "seating", "cornerSofa", [2.7, 1.8, 0.82], [2.2, 3.4], "#A3ABA3", "linen"),
  item("armchair", "seating", "armchair", [0.82, 0.86, 0.8], [0.65, 1.0], "#9C5A3C", "boucle"),
  item("diningChair", "seating", "chair", [0.46, 0.52, 0.82], [0.4, 0.56], "#8C6A4E", "oak"),
  item("bench", "seating", "bench", [1.4, 0.38, 0.45], [0.8, 2.2], "#B89A78", "oak"),
  item("pouf", "seating", "stool", [0.5, 0.5, 0.42], [0.35, 0.8], "#D8CDBB", "boucle"),
  item("singleBed", "beds", "bed", [0.98, 2.06, 0.9], [0.9, 1.2], "#E7E1D6", "linen"),
  item("doubleBed", "beds", "bed", [1.66, 2.1, 0.95], [1.4, 2.1], "#E7E1D6", "linen"),
  item("mattress", "beds", "mattress", [1.4, 2.0, 0.2], [0.7, 2.0], "#F4F1EA", "linen"),
  item("diningTable", "tables", "table", [1.8, 0.9, 0.75], [0.8, 3.0], "#B89A78", "oak"),
  item("roundTable", "tables", "roundTable", [1.1, 1.1, 0.75], [0.6, 1.6], "#B89A78", "oak"),
  item("coffeeTable", "tables", "table", [1.1, 0.6, 0.42], [0.6, 1.6], "#8C6A4E", "walnut"),
  item("desk", "tables", "desk", [1.4, 0.7, 0.74], [1.0, 2.0], "#E9E4DA", "oak"),
  item("bookshelf", "storage", "shelf", [0.8, 0.3, 2.0], [0.4, 3.2], "#E9E4DA", "oak"),
  item("wardrobe", "storage", "wardrobe", [1.5, 0.6, 2.2], [0.5, 3.0], "#F2EFE9", "lacquer"),
  item("sideboard", "storage", "sideboard", [1.6, 0.45, 0.75], [0.8, 2.4], "#8C6A4E", "walnut"),
  item("tvBench", "storage", "sideboard", [1.8, 0.4, 0.45], [1.0, 2.4], "#4A4845", "lacquer"),
  item("rug", "rugs", "rug", [2.0, 1.4, 0.01], [0.8, 4.0], "#C9BBA6", "wool", { flat: true }),
  item("roundRug", "rugs", "roundRug", [1.6, 1.6, 0.01], [0.8, 3.0], "#A3ABA3", "wool", { flat: true }),
  item("runner", "rugs", "rug", [2.4, 0.8, 0.01], [1.2, 4.0], "#9C5A3C", "wool", { flat: true }),
  item("floorLamp", "lighting", "floorLamp", [0.4, 0.4, 1.6], [0.3, 0.6], "#E8DCC4", "linen"),
  item("pendant", "lighting", "pendant", [0.45, 0.45, 0.3], [0.2, 0.9], "#E8DCC4", "linen", {
    elevation: 1.9,
  }),
  item("counter", "kitchen", "counter", [2.4, 0.62, 0.9], [0.6, 4.8], "#F2EFE9", "lacquer"),
  item("fridge", "kitchen", "fridge", [0.6, 0.65, 1.85], [0.55, 0.9], "#E3E3E0", "metal"),
  item("stove", "kitchen", "stove", [0.6, 0.62, 0.9], [0.6, 0.9], "#E3E3E0", "metal"),
  item("kitchenSink", "kitchen", "sink", [0.8, 0.62, 0.9], [0.6, 1.2], "#F2EFE9", "lacquer"),
  item("bathtub", "bath", "bathtub", [1.7, 0.75, 0.58], [1.4, 1.9], "#FFFFFF", "ceramic"),
  item("shower", "bath", "shower", [0.9, 0.9, 2.0], [0.8, 1.4], "#DDE6E8", "glass"),
  item("toilet", "bath", "toilet", [0.38, 0.62, 0.78], [0.36, 0.42], "#FFFFFF", "ceramic"),
  item("washbasin", "bath", "washbasin", [0.6, 0.45, 0.85], [0.4, 1.2], "#FFFFFF", "ceramic"),
  item("plant", "decor", "plant", [0.5, 0.5, 1.2], [0.3, 1.0], "#6F8A65", "leaf"),
  item("tv", "decor", "tv", [1.25, 0.08, 0.72], [0.8, 2.0], "#1D1C1A", "metal", { elevation: 0.5 }),
];

export function genericItem(id: string): GenericItem | undefined {
  return GENERIC_ITEMS.find((g) => g.id === id);
}

interface ShapedItem {
  readonly source: string;
  readonly type: string;
  readonly shape?: Shape;
}

/**
 * The procedural model an item is drawn with: a generic item's catalogue shape, or the stand-in
 * guessed for an IKEA product that came without a 3D model. Undefined means a plain box.
 */
export function itemShape(item: ShapedItem): Shape | undefined {
  return item.source === "generic" ? genericItem(item.type)?.shape : item.shape;
}

/** The first catalogue entry drawn with a shape: its default size, elevation and flatness. */
export function shapeDefaults(shape: Shape): GenericItem | undefined {
  return GENERIC_ITEMS.find((g) => g.shape === shape);
}

/** Rugs: drawn under everything, walked over in 3D, never an obstacle. */
export function isFlatItem(item: ShapedItem): boolean {
  if (item.source === "generic") return genericItem(item.type)?.flat === true;
  return item.shape === "rug" || item.shape === "roundRug";
}

/** Bottom to top as the plan draws them: rugs, then by elevation, ties in placing order. */
export function drawOrder<T extends ShapedItem & { readonly elevation: number }>(items: readonly T[]): T[] {
  return [...items].sort(
    (a, b) => Number(isFlatItem(b)) - Number(isFlatItem(a)) || a.elevation - b.elevation,
  );
}

/** What a sofa becomes at a given width; drives "at 220 cm it becomes a 3-seater". */
export function seatCount(width: number): number {
  return Math.max(1, Math.min(5, Math.round((width - 0.3) / 0.62)));
}

/** Shelf boards for a height: one every ~38 cm. */
export function boardCount(height: number): number {
  return Math.max(2, Math.round(height / 0.38));
}

/** Wardrobe doors for a width: one per ~50 cm. */
export function doorCount(width: number): number {
  return Math.max(1, Math.round(width / 0.5));
}

export const COLOURS: readonly { id: string; hex: string }[] = [
  { id: "oat", hex: "#D8CDBB" },
  { id: "sage", hex: "#A3ABA3" },
  { id: "charcoal", hex: "#4A4845" },
  { id: "inkBlue", hex: "#4E5D6C" },
  { id: "rust", hex: "#9C5A3C" },
];

export const MATERIALS = ["linen", "boucle", "leather"] as const;

export const FLOOR_MATERIALS = [
  { id: "oak", hex: "#E3CFAF" },
  { id: "walnut", hex: "#8A6649" },
  { id: "concrete", hex: "#C9C6BF" },
  { id: "terrazzo", hex: "#E8E3DA" },
  { id: "tile", hex: "#EAEAE6" },
  { id: "carpet", hex: "#CFC6B8" },
] as const;
