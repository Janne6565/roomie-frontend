import { describe, expect, it } from "vitest";
import { EMPTY_PLAN, type Plan } from "@/domain/types";
import { canStand, obstaclesOf, slide, wallPieces } from "./geometry";

const plan: Plan = {
  ...EMPTY_PLAN,
  corners: [
    { id: "a", x: 0, y: 0 },
    { id: "b", x: 4, y: 0 },
  ],
  walls: [
    { id: "w", a: "a", b: "b", thickness: 0.2, height: null, bulge: 0, exterior: false, lockedLength: null },
  ],
  openings: [
    {
      id: "door",
      wallId: "w",
      kind: "door",
      t: 0.25,
      width: 0.9,
      height: 2.1,
      sill: 0,
      hinge: "a",
      swing: "left",
    },
    {
      id: "win",
      wallId: "w",
      kind: "window",
      t: 0.75,
      width: 1.2,
      height: 1.3,
      sill: 0.9,
      hinge: "a",
      swing: "left",
    },
  ],
};

describe("wallPieces", () => {
  const { pieces, panes } = wallPieces(plan, 2.5);
  it("cuts the door to the floor and leaves a lintel above it", () => {
    const atDoor = pieces.filter((p) => p.a.x >= 0.55 - 1e-9 && p.b.x <= 1.45 + 1e-9);
    expect(atDoor).toHaveLength(1);
    expect(atDoor[0]).toMatchObject({ y0: 2.1, y1: 2.5 });
  });
  it("keeps a parapet and a lintel at the window and adds glass", () => {
    const atWindow = pieces
      .filter((p) => p.a.x >= 2.4 - 1e-9 && p.b.x <= 3.6 + 1e-9)
      .map((p) => [p.y0, p.y1]);
    expect(atWindow).toEqual([
      [0, 0.9],
      [2.2, 2.5],
    ]);
    expect(panes).toHaveLength(1);
  });
  it("leaves the wall solid between and beside the openings", () => {
    const full = pieces.filter((p) => p.y0 === 0 && p.y1 === 2.5);
    expect(full.map((p) => [p.a.x, p.b.x].map((v) => Math.round(v * 100) / 100))).toEqual([
      [0, 0.55],
      [1.45, 2.4],
      [3.6, 4],
    ]);
  });
});

describe("walking", () => {
  const { pieces } = wallPieces(plan, 2.5);
  const o = obstaclesOf(plan, pieces);
  it("walks through the door but not through the wall or the window", () => {
    expect(canStand({ x: 1, y: 0 }, 0.25, o)).toBe(true);
    expect(canStand({ x: 2, y: 0 }, 0.25, o)).toBe(false);
    expect(canStand({ x: 3, y: 0 }, 0.25, o)).toBe(false);
  });
  it("slides along a wall instead of stopping dead", () => {
    const next = slide({ x: 2, y: 0.5 }, { x: 0.3, y: -0.3 }, 0.25, o);
    expect(next.x).toBeCloseTo(2.3);
    expect(next.y).toBeCloseTo(0.5);
  });
});
