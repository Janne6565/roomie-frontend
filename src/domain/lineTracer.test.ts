import { describe, expect, it } from "vitest";
import { type Luma, traceLineAt } from "./lineTracer";

/** A white canvas with black rectangles. */
function canvas(width: number, height: number, rects: [number, number, number, number][]): Luma {
  const data = new Uint8ClampedArray(width * height).fill(255);
  for (const [x0, y0, x1, y1] of rects) {
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) data[y * width + x] = 0;
  }
  return { width, height, data };
}

describe("traceLineAt", () => {
  it("finds both ends of a horizontal wall from a click near it", () => {
    const luma = canvas(200, 100, [[20, 40, 170, 45]]);
    const line = traceLineAt(luma, { x: 90, y: 50 });
    expect(line).not.toBeNull();
    const xs = [line?.a.x ?? 0, line?.b.x ?? 0].sort((m, n) => m - n);
    expect(xs[0]).toBeCloseTo(20, -1);
    expect(xs[1]).toBeCloseTo(170, -1);
    expect(line?.a.y).toBeCloseTo(42.5, 0);
    expect(line?.thickness).toBe(6);
  });

  it("stops at a doorway gap wider than the tolerance", () => {
    const luma = canvas(300, 100, [
      [10, 40, 100, 44],
      [160, 40, 290, 44],
    ]);
    const line = traceLineAt(luma, { x: 50, y: 42 });
    expect(Math.max(line?.a.x ?? 0, line?.b.x ?? 0)).toBeLessThan(110);
  });

  it("follows a vertical wall through a T junction", () => {
    const luma = canvas(100, 200, [
      [40, 10, 44, 190],
      [44, 100, 95, 104],
    ]);
    const line = traceLineAt(luma, { x: 42, y: 50 });
    const ys = [line?.a.y ?? 0, line?.b.y ?? 0].sort((m, n) => m - n);
    expect(ys[0]).toBeLessThan(15);
    expect(ys[1]).toBeGreaterThan(185);
  });

  it("returns null on blank paper", () => {
    expect(traceLineAt(canvas(50, 50, []), { x: 25, y: 25 })).toBeNull();
  });
});
