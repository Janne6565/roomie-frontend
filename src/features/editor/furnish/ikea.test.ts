import { describe, expect, it } from "vitest";
import { parseMeasureText } from "./ikea";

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
