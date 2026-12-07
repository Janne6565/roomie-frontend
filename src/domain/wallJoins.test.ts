import { describe, expect, it } from "vitest";
import { EMPTY_PLAN, type Plan, type Wall } from "./types";
import { reach, wallReach } from "./wallJoins";

function wall(id: string, a: string, b: string, thickness: number): Wall {
  return { id, a, b, thickness, height: null, bulge: 0, exterior: true, lockedLength: null };
}

function plan(corners: [string, number, number][], walls: Wall[]): Plan {
  return { ...EMPTY_PLAN, corners: corners.map(([id, x, y]) => ({ id, x, y })), walls };
}

describe("wallReach", () => {
  it("reaches into an L corner by the neighbour's half thickness, not its own", () => {
    const p = plan(
      [
        ["a", 0, 0],
        ["b", 3, 0],
        ["c", 0, 2],
      ],
      [wall("thick", "a", "b", 0.24), wall("thin", "a", "c", 0.12)],
    );
    const r = wallReach(p);
    expect(r.get("thick")?.a.extend).toBeCloseTo(0.06);
    expect(r.get("thin")?.a.extend).toBeCloseTo(0.12);
    const start = reach({ x: 0, y: 0 }, r.get("thick")?.a ?? { extend: 0, out: { x: 0, y: 0 } });
    expect(start.x).toBeCloseTo(-0.06);
    expect(start.y).toBeCloseTo(0);
  });

  it("leaves free ends where they are", () => {
    const p = plan(
      [
        ["a", 0, 0],
        ["b", 3, 0],
      ],
      [wall("w", "a", "b", 0.24)],
    );
    expect(wallReach(p).get("w")).toMatchObject({ a: { extend: 0 }, b: { extend: 0 } });
  });

  it("butts walls that continue in a straight line", () => {
    const p = plan(
      [
        ["a", 0, 0],
        ["b", 2, 0],
        ["c", 4, 0],
      ],
      [wall("left", "a", "b", 0.24), wall("right", "b", "c", 0.12)],
    );
    const r = wallReach(p);
    expect(r.get("left")?.b.extend).toBeCloseTo(0);
    expect(r.get("right")?.a.extend).toBeCloseTo(0);
  });

  it("takes the thickest wall at a T junction", () => {
    const p = plan(
      [
        ["m", 0, 0],
        ["l", -2, 0],
        ["r", 2, 0],
        ["s", 0, 2],
      ],
      [wall("left", "m", "l", 0.24), wall("right", "m", "r", 0.12), wall("stem", "m", "s", 0.12)],
    );
    expect(wallReach(p).get("stem")?.a.extend).toBeCloseTo(0.12);
  });
});
