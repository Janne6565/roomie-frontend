import { describe, expect, it } from "vitest";
import { solveForArea } from "./areaSolver";
import { dist } from "./geometry";
import { addRoomRectangle, updateRoom } from "./operations";
import { detectRooms, totalArea } from "./rooms";
import { EMPTY_PLAN, type Plan, type Wall } from "./types";

function wall(id: string, a: string, b: string, lockedLength: number | null = null): Wall {
  return { id, a, b, thickness: 0.2, height: null, bulge: 0, exterior: true, lockedLength };
}

const sketch: Plan = {
  ...EMPTY_PLAN,
  corners: [
    { id: "a", x: 0, y: 0 },
    { id: "b", x: 5, y: 0 },
    { id: "c", x: 5, y: 3 },
    { id: "d", x: 0, y: 3 },
  ],
  walls: [wall("1", "a", "b"), wall("2", "b", "c"), wall("3", "c", "d"), wall("4", "d", "a")],
};

describe("solveForArea", () => {
  it("scales a sketch uniformly to the given area", () => {
    const result = solveForArea(sketch, 60);
    expect(result?.exact).toBe(true);
    expect(totalArea(detectRooms(result?.plan ?? sketch))).toBeCloseTo(60, 1);
    expect(result?.scale).toBeCloseTo(2, 2);
  });

  it("keeps a locked length while reaching the area", () => {
    const locked = { ...sketch, walls: [wall("1", "a", "b", 8), ...sketch.walls.slice(1)] };
    const result = solveForArea(locked, 40);
    const corners = new Map(result?.plan.corners.map((c) => [c.id, c]));
    expect(dist(corners.get("a") ?? { x: 0, y: 0 }, corners.get("b") ?? { x: 0, y: 0 })).toBeCloseTo(8, 2);
    expect(totalArea(detectRooms(result?.plan ?? sketch))).toBeCloseTo(40, 0);
    // The sketch was a rectangle and must stay one: b-c vertical, c-d horizontal.
    const b = corners.get("b");
    const c = corners.get("c");
    const d = corners.get("d");
    expect(Math.abs((b?.x ?? 0) - (c?.x ?? 1))).toBeLessThan(0.01);
    expect(Math.abs((c?.y ?? 0) - (d?.y ?? 1))).toBeLessThan(0.01);
    expect(dist(b ?? { x: 0, y: 0 }, c ?? { x: 0, y: 0 })).toBeCloseTo(5, 1);
  });

  it("gives up on a plan without rooms", () => {
    expect(solveForArea({ ...EMPTY_PLAN }, 40)).toBeNull();
  });

  it("hits the living area with a balcony counted a quarter", () => {
    // 4 × 4 flat and a 2 × 4 balcony: 16 + 8 · 0.25 = 18 m² living area in the sketch.
    let withBalcony = addRoomRectangle(EMPTY_PLAN, { x: 0, y: 0 }, { x: 4, y: 4 }, 0.1, 0.05);
    withBalcony = addRoomRectangle(withBalcony, { x: 4, y: 0 }, { x: 6, y: 4 }, 0.1, 0.05);
    withBalcony = updateRoom(withBalcony, { x: 5, y: 2 }, { countedShare: 0.25 });
    const result = solveForArea(withBalcony, 72);
    expect(result?.scale).toBeCloseTo(2, 2);
    const rooms = detectRooms(result?.plan ?? withBalcony);
    expect(totalArea(rooms)).toBeCloseTo(72, 1);
    expect(rooms.find((r) => r.share === 0.25)?.area).toBeCloseTo(32, 1);
  });
});
