import { describe, expect, it } from "vitest";
import { placeOpening } from "./openingPlacement";
import { EMPTY_PLAN, type Plan, type Wall } from "./types";

function wall(id: string, a: string, b: string, thickness = 0.2): Wall {
  return { id, a, b, thickness, height: null, bulge: 0, exterior: true, lockedLength: null };
}

/** A wall a–b on the x axis, with a perpendicular wall at each end. */
function niche(length: number, neighbour = 0.2): Plan {
  return {
    ...EMPTY_PLAN,
    corners: [
      { id: "a", x: 0, y: 0 },
      { id: "b", x: length, y: 0 },
      { id: "c", x: 0, y: 2 },
      { id: "d", x: length, y: 2 },
    ],
    walls: [wall("w", "a", "b"), wall("left", "a", "c", neighbour), wall("right", "b", "d", neighbour)],
  };
}

describe("placeOpening", () => {
  it("keeps the default width, snapped, on a long enough wall", () => {
    const p = placeOpening(niche(3), "w", 0.31, "window");
    expect(p).toMatchObject({ width: 1.2, fits: true });
    expect((p?.t ?? 0) * 3).toBeCloseTo(0.95);
  });

  it("stretches a window across a short wall's clear span", () => {
    const p = placeOpening(niche(1), "w", 0.2, "window");
    expect(p?.fits).toBe(true);
    expect(p?.width).toBeCloseTo(0.8);
    expect(p?.t).toBeCloseTo(0.5);
  });

  it("insets each end by the thickest wall meeting there", () => {
    const p = placeOpening(niche(1, 0.4), "w", 0.5, "window");
    expect(p?.width).toBeCloseTo(0.6);
  });

  it("uses the whole length when nothing meets the wall's ends", () => {
    const plan: Plan = { ...niche(1), walls: [wall("w", "a", "b")] };
    expect(placeOpening(plan, "w", 0.5, "window")?.width).toBeCloseTo(1);
  });

  it("still refuses doors and plain openings on a short wall", () => {
    expect(placeOpening(niche(0.8), "w", 0.5, "door")?.fits).toBe(false);
    expect(placeOpening(niche(0.8), "w", 0.5, "opening")?.fits).toBe(false);
  });

  it("refuses a window when the clear span is tiny", () => {
    expect(placeOpening(niche(0.4), "w", 0.5, "window")?.fits).toBe(false);
  });
});
