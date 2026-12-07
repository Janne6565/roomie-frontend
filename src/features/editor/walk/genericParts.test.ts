import { describe, expect, it } from "vitest";
import { GENERIC_ITEMS } from "@/domain/catalogue";
import { genericParts, type Part } from "./genericParts";

const extent = (p: Part) =>
  p.kind === "box"
    ? { x: p.x, z: p.z, y: p.y }
    : p.kind === "cyl"
      ? { x: [p.x - p.r, p.x + p.r], z: [p.z - p.r, p.z + p.r], y: p.y }
      : { x: [p.x - p.r, p.x + p.r], z: [p.z - p.r, p.z + p.r], y: [p.y - p.r, p.y + p.r] };

describe("genericParts", () => {
  it.each(GENERIC_ITEMS.map((g) => [g.id, g] as const))("%s stays inside its footprint", (_, g) => {
    const parts = genericParts({
      type: g.id,
      width: g.width,
      depth: g.depth,
      height: g.height,
      color: g.color,
    });
    expect(parts.length).toBeGreaterThan(0);
    for (const p of parts) {
      const e = extent(p);
      expect(e.x[0]).toBeGreaterThanOrEqual(-g.width / 2 - 1e-6);
      expect(e.x[1]).toBeLessThanOrEqual(g.width / 2 + 1e-6);
      expect(e.z[0]).toBeGreaterThanOrEqual(-g.depth / 2 - 1e-6);
      expect(e.z[1]).toBeLessThanOrEqual(g.depth / 2 + 0.03);
    }
  });
  it("gives a wider sofa more seat cushions", () => {
    const count = (w: number) =>
      genericParts({ type: "sofa", width: w, depth: 0.95, height: 0.82, color: "#ccc" }).length;
    expect(count(3.0)).toBeGreaterThan(count(1.5));
  });
});
