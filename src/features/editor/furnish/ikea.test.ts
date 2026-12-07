import { describe, expect, it } from "vitest";
import { parseMeasureText, sizeForShape } from "./ikea";

describe("parseMeasureText", () => {
  it("reads three numbers as width, depth and height", () => {
    const size = parseMeasureText("120x42x38 cm");
    expect(size.width).toBeCloseTo(1.2);
    expect(size.depth).toBeCloseTo(0.42);
    expect(size.height).toBeCloseTo(0.38);
  });

  it("trusts only the width when fewer numbers are listed", () => {
    expect(parseMeasureText("77x147 cm")).toEqual({ width: 0.77 });
    expect(parseMeasureText("3 m")).toEqual({ width: 3 });
  });

  it("accepts decimal commas and millimetres", () => {
    expect(parseMeasureText("40,5x30x20 cm").width).toBeCloseTo(0.405);
    expect(parseMeasureText("600x400x300 mm").height).toBeCloseTo(0.3);
  });

  it("gives up on anything else", () => {
    expect(parseMeasureText("Ø45 cm")).toEqual({});
    expect(parseMeasureText(null)).toEqual({});
    expect(parseMeasureText("")).toEqual({});
  });
});

describe("sizeForShape", () => {
  it("reads two numbers as width x length for a bed", () => {
    const size = sizeForShape("bed", "140x200 cm");
    expect(size.width).toBeCloseTo(1.4);
    expect(size.depth).toBeCloseTo(2);
    expect(size.height).toBeGreaterThan(0.5);
  });

  it("reads two numbers as width x height for a shelf", () => {
    const size = sizeForShape("shelf", "77x147 cm");
    expect(size.width).toBeCloseTo(0.77);
    expect(size.height).toBeCloseTo(1.47);
  });

  it("makes a diameter round", () => {
    const size = sizeForShape("roundRug", "Ø150 cm");
    expect(size.width).toBeCloseTo(1.5);
    expect(size.depth).toBeCloseTo(1.5);
  });

  it("fills the gaps from the catalogue piece of the same shape", () => {
    const sofa = sizeForShape("sofa", "228 cm");
    expect(sofa.width).toBeCloseTo(2.28);
    expect(sofa.depth).toBeCloseTo(0.95);
    expect(sofa.height).toBeCloseTo(0.82);
    expect(sizeForShape(null, null)).toEqual({ width: 1, depth: 0.6, height: 0.8 });
  });
});
