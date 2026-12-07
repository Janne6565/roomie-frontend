import { describe, expect, it } from "vitest";
import { snapPoint } from "./snap";
import { EMPTY_PLAN, type Plan } from "./types";

const plan: Plan = {
  ...EMPTY_PLAN,
  corners: [
    { id: "a", x: 0, y: 0 },
    { id: "b", x: 4, y: 0 },
  ],
  walls: [
    { id: "w", a: "a", b: "b", thickness: 0.2, height: null, bulge: 0, exterior: true, lockedLength: null },
  ],
};
const all = { grid: true, angle: true, ends: true, faces: true, tolerance: 0.15 };

describe("snapPoint", () => {
  it("prefers an existing corner", () => {
    expect(snapPoint(plan, { x: 3.93, y: 0.08 }, all)).toMatchObject({
      kind: "corner",
      cornerId: "b",
      point: { x: 4, y: 0 },
    });
  });

  it("lands on a wall", () => {
    expect(snapPoint(plan, { x: 2.03, y: 0.1 }, { ...all, grid: false })).toMatchObject({
      kind: "wall",
      point: { x: 2.03, y: 0 },
    });
  });

  it("locks the drawing angle to 15° steps and rounds the length", () => {
    const r = snapPoint(plan, { x: 1.02, y: 3.04 }, { ...all, from: { x: 1, y: 1 } });
    expect(r.kind).toBe("angle");
    expect(r.angle).toBe(90);
    expect(r.point.x).toBeCloseTo(1);
    expect(r.point.y).toBeCloseTo(3.05);
  });

  it("falls back to the 10 cm grid", () => {
    expect(snapPoint(plan, { x: 1.234, y: 2.876 }, all).point).toEqual({ x: 1.2, y: 2.9 });
  });

  it("does nothing but hard targets when free", () => {
    expect(
      snapPoint(plan, { x: 1.234, y: 2.876 }, { ...all, free: true, from: { x: 0, y: 0 } }).point,
    ).toEqual({ x: 1.234, y: 2.876 });
  });
});
