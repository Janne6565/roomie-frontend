import { describe, expect, it } from "vitest";
import { shapeForPoly, sizeForPoly } from "./polyPizza";

describe("shapeForPoly", () => {
  it("reads the title first, then the tags", () => {
    expect(shapeForPoly("Bed Double", [])).toBe("bed");
    expect(shapeForPoly("Lounge 01", ["sofa", "furniture"])).toBe("sofa");
    expect(shapeForPoly("Thing", ["furniture"])).toBeNull();
  });
});

describe("sizeForPoly", () => {
  it("gives known furniture the catalogue width and keeps the proportions", () => {
    // A sofa modelled in centimetres, 200 x 80 x 90.
    const size = sizeForPoly({ x: 200, y: 80, z: 90 }, "sofa");
    expect(size.width).toBeCloseTo(2.2);
    expect(size.height).toBeCloseTo(0.88);
    expect(size.depth).toBeCloseTo(0.99);
  });

  it("measures a lying model by its longer side", () => {
    // A bed modelled along its length (z) gets a bed's length, not a bed's width.
    const size = sizeForPoly({ x: 1, y: 0.5, z: 2 }, "bed");
    expect(size.depth).toBeCloseTo(2.06);
    expect(size.width).toBeCloseTo(1.03);
  });

  it("takes unknown things as metres when that is plausible", () => {
    expect(sizeForPoly({ x: 0.4, y: 1.2, z: 0.4 }, null)).toEqual({ width: 0.4, depth: 0.4, height: 1.2 });
  });

  it("scales unknown things in odd units to a metre across", () => {
    const size = sizeForPoly({ x: 50, y: 25, z: 10 }, null);
    expect(size.width).toBeCloseTo(1);
    expect(size.height).toBeCloseTo(0.5);
  });
});
