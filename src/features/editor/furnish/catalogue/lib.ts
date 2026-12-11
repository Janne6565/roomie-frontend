import { type CategoryId, GENERIC_ITEMS, type GenericItem, type Shape } from "@/domain/catalogue";

export function filterGeneric(
  category: CategoryId | "all",
  query: string,
  name: (id: string) => string,
): GenericItem[] {
  const q = query.trim().toLowerCase();
  return GENERIC_ITEMS.filter((g) =>
    q
      ? name(g.id).toLowerCase().includes(q) || g.category.includes(q)
      : category === "all" || g.category === category,
  );
}

export function sizeRange(g: GenericItem): string {
  const cm = (m: number) => Math.round(m * 100);
  const round =
    g.shape === "roundTable" || g.shape === "roundRug" || g.shape === "stool" || g.shape === "plant";
  return `${round ? "Ø " : ""}${cm(g.minWidth)}–${cm(g.maxWidth)} cm`;
}

type Rect = readonly [number, number, number, number, number];

/** Little 100×70 thumbnails per shape, as drawn in the design's catalogue cards. */
export const THUMBS: Record<Shape, readonly Rect[]> = {
  sofa: [
    [5, 10, 90, 16, 4],
    [5, 10, 12, 50, 4],
    [83, 10, 12, 50, 4],
    [17, 26, 66, 34, 3],
  ],
  cornerSofa: [
    [5, 6, 90, 16, 4],
    [5, 6, 16, 58, 4],
    [21, 22, 74, 26, 3],
    [21, 40, 30, 24, 3],
  ],
  armchair: [
    [25, 8, 50, 14, 4],
    [25, 8, 10, 50, 4],
    [65, 8, 10, 50, 4],
    [35, 22, 30, 36, 3],
  ],
  chair: [
    [33, 12, 34, 8, 2],
    [33, 20, 34, 34, 4],
  ],
  stool: [[32, 17, 36, 36, 18]],
  bench: [[8, 26, 84, 18, 3]],
  bed: [
    [18, 4, 64, 62, 4],
    [24, 8, 24, 12, 4],
    [52, 8, 24, 12, 4],
    [18, 26, 64, 40, 3],
  ],
  mattress: [
    [24, 6, 52, 58, 5],
    [28, 10, 44, 50, 4],
  ],
  table: [[10, 15, 80, 40, 4]],
  roundTable: [[25, 5, 50, 50, 25]],
  desk: [
    [8, 18, 84, 34, 3],
    [60, 22, 26, 26, 2],
  ],
  shelf: [
    [10, 26, 80, 18, 2],
    [30, 26, 2, 18, 0],
    [50, 26, 2, 18, 0],
    [70, 26, 2, 18, 0],
  ],
  wardrobe: [
    [8, 20, 84, 30, 2],
    [50, 20, 1, 30, 0],
  ],
  sideboard: [[8, 24, 84, 22, 3]],
  rug: [[6, 10, 88, 50, 4]],
  roundRug: [[22, 3, 56, 56, 28]],
  floorLamp: [
    [38, 15, 24, 24, 12],
    [46, 23, 8, 8, 4],
  ],
  pendant: [[34, 12, 32, 32, 16]],
  counter: [
    [4, 22, 92, 26, 2],
    [20, 28, 14, 14, 7],
    [60, 28, 22, 14, 3],
  ],
  fridge: [[28, 14, 44, 44, 3]],
  stove: [
    [25, 12, 50, 46, 3],
    [32, 18, 14, 14, 7],
    [54, 18, 14, 14, 7],
    [32, 36, 14, 14, 7],
    [54, 36, 14, 14, 7],
  ],
  sink: [
    [20, 16, 60, 38, 3],
    [30, 22, 40, 26, 8],
  ],
  bathtub: [
    [8, 14, 84, 42, 10],
    [14, 20, 72, 30, 12],
  ],
  shower: [
    [22, 8, 56, 56, 2],
    [28, 14, 44, 44, 2],
  ],
  toilet: [
    [38, 6, 24, 12, 2],
    [36, 18, 28, 42, 14],
  ],
  washbasin: [
    [24, 18, 52, 34, 6],
    [32, 24, 36, 22, 10],
  ],
  plant: [
    [30, 10, 40, 40, 20],
    [40, 20, 20, 20, 10],
  ],
  tv: [[10, 30, 80, 8, 2]],
};
