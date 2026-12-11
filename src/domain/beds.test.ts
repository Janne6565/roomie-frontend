import { describe, expect, it } from "vitest";
import { bedsWithMattress, MODEL_DECK, mattressSizeFor, PROCEDURAL_DECK, restOnBed } from "./beds";
import { allOverlaps } from "./furnish";
import { deleteItem, updateItem } from "./operations";
import { EMPTY_PLAN, type Item, type Plan } from "./types";

const item = (id: string, extra: Partial<Item> = {}): Item => ({
  id,
  source: "generic",
  type: "doubleBed",
  name: id,
  x: 0,
  y: 0,
  rotation: 0,
  width: 1.66,
  depth: 2.1,
  height: 0.95,
  elevation: 0,
  color: "#fff",
  material: "linen",
  locked: false,
  ...extra,
});

const mattress = (extra: Partial<Item> = {}) =>
  item("m", { type: "mattress", width: 1.4, depth: 2, height: 0.2, ...extra });

const planOf = (...items: Item[]): Plan => ({ ...EMPTY_PLAN, items });

describe("restOnBed", () => {
  it("lifts a mattress onto a drawn bed and keeps it in front of the headboard", () => {
    const bed = item("b");
    const rested = restOnBed(planOf(bed), mattress({ x: 0.5, y: -0.5 }));
    expect(rested?.elevation).toBe(PROCEDURAL_DECK);
    // Pulled in so its 1.4 m stay within the 1.66 m frame, and behind it lies the headboard.
    expect(rested?.x).toBeCloseTo(0.13);
    expect(rested?.y).toBeCloseTo(-1.05 + 0.07 + 1);
  });

  it("uses the typical deck height for a downloaded bed model", () => {
    const bed = item("b", { source: "ikea", type: "00000000", shape: "bed", modelPath: "/m.glb" });
    expect(restOnBed(planOf(bed), mattress())?.elevation).toBe(MODEL_DECK);
  });

  it("turns with the bed by whole quarter turns", () => {
    const bed = item("b", { rotation: 30 });
    expect(restOnBed(planOf(bed), mattress({ rotation: 10 }))?.rotation).toBe(30);
    expect(restOnBed(planOf(bed), mattress({ rotation: 110, width: 2, depth: 1.4 }))?.rotation).toBe(120);
  });

  it("keeps a corrected height while it stays on the same bed", () => {
    const bed = item("b");
    const placed = mattress({ elevation: 0.4 });
    expect(restOnBed(planOf(bed, placed), { ...placed, x: 0.05 }, "m")?.elevation).toBe(0.4);
  });

  it("puts it back on the floor off any bed, and leaves other items alone", () => {
    expect(restOnBed(planOf(item("b")), mattress({ x: 5, elevation: 0.32 }))?.elevation).toBe(0);
    expect(restOnBed(planOf(item("b")), item("sofa", { type: "sofa" }))).toBeNull();
  });
});

describe("mattressSizeFor", () => {
  it("fills a drawn frame and rounds a model's outer size down to the usual sizes", () => {
    expect(mattressSizeFor(item("b"))).toEqual({ width: 1.6, depth: 2 });
    expect(mattressSizeFor({ source: "ikea", modelPath: "/m.glb", width: 1.56, depth: 2.09 })).toEqual({
      width: 1.4,
      depth: 2,
    });
  });
});

describe("a bed with its mattress", () => {
  const bed = item("b");
  const on = mattress({ elevation: PROCEDURAL_DECK, x: 0, y: 0.03 });

  it("is not an overlap, and the bed is drawn bare", () => {
    expect(allOverlaps(planOf(bed, on))).toBe(0);
    expect(bedsWithMattress([bed, on]).has("b")).toBe(true);
    expect(bedsWithMattress([bed, { ...on, elevation: 0, x: 4 }]).size).toBe(0);
  });

  it("moves, turns and lifts the mattress with the bed", () => {
    const moved = updateItem(planOf(bed, on), "b", { x: 1, rotation: 90, elevation: 0.1 });
    const m = moved.items.find((i) => i.id === "m");
    expect(m?.rotation).toBe(90);
    expect(m?.x).toBeCloseTo(1 - 0.03);
    expect(m?.y).toBeCloseTo(0);
    expect(m?.elevation).toBeCloseTo(PROCEDURAL_DECK + 0.1);
  });

  it("drops the mattress to the floor when the bed is deleted", () => {
    const left = deleteItem(planOf(bed, on), "b");
    expect(left.items).toHaveLength(1);
    expect(left.items[0]?.elevation).toBe(0);
  });
});
