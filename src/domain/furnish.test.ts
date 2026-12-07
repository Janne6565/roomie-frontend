import { describe, expect, it } from "vitest";
import { overlapOf, overlapsOf, snapToWall } from "./furnish";
import { EMPTY_PLAN, type Item, type Plan } from "./types";

const item = (id: string, x: number, y: number, extra: Partial<Item> = {}): Item => ({
  id,
  source: "generic",
  type: "sofa",
  name: id,
  x,
  y,
  rotation: 0,
  width: 2,
  depth: 1,
  height: 0.8,
  elevation: 0,
  color: "#fff",
  material: "linen",
  locked: false,
  ...extra,
});

describe("overlapOf", () => {
  it("finds the overlap depth and the shortest push apart", () => {
    const o = overlapOf(item("a", 0, 0), item("b", 1.8, 0));
    expect(o?.depth).toBeCloseTo(0.2);
    expect(o?.push.x).toBeCloseTo(-0.2);
  });
  it("ignores items that only touch", () => {
    expect(overlapOf(item("a", 0, 0), item("b", 2, 0))).toBeNull();
  });
  it("handles rotation", () => {
    expect(overlapOf(item("a", 0, 0), item("b", 1.2, 0, { rotation: 90 }))).not.toBeNull();
    expect(overlapOf(item("a", 0, 0), item("b", 1.6, 0, { rotation: 90 }))).toBeNull();
  });
  it("never counts rugs", () => {
    const plan: Plan = { ...EMPTY_PLAN, items: [item("a", 0, 0), item("rug", 0, 0, { type: "rug" })] };
    expect(overlapsOf(plan, "a")).toEqual([]);
  });
});

describe("snapToWall", () => {
  const plan: Plan = {
    ...EMPTY_PLAN,
    corners: [
      { id: "c1", x: 0, y: 0 },
      { id: "c2", x: 6, y: 0 },
    ],
    walls: [
      {
        id: "w",
        a: "c1",
        b: "c2",
        thickness: 0.2,
        height: null,
        bulge: 0,
        exterior: false,
        lockedLength: null,
      },
    ],
  };
  it("puts the back flush to the wall face, facing away from it", () => {
    const s = snapToWall(plan, { x: 3, y: 0.7, width: 2, depth: 1, rotation: 10 });
    expect(s).toEqual({ x: 3, y: 0.6, rotation: 0 });
  });
  it("turns the item round on the other side of the wall", () => {
    const s = snapToWall(plan, { x: 3, y: -0.62, width: 2, depth: 1, rotation: 0 });
    expect(s?.y).toBeCloseTo(-0.6);
    expect(Math.abs(s?.rotation ?? 0)).toBeCloseTo(180);
  });
  it("leaves items in the middle of the room alone", () => {
    expect(snapToWall(plan, { x: 3, y: 2, width: 2, depth: 1, rotation: 0 })).toBeNull();
  });
});
