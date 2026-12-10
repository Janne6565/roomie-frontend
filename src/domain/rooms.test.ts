import { describe, expect, it } from "vitest";
import { addRoomRectangle, updateRoom } from "./operations";
import { detectRooms, totalArea } from "./rooms";
import { EMPTY_PLAN, type Plan, type Wall } from "./types";

function wall(id: string, a: string, b: string, bulge = 0): Wall {
  return { id, a, b, thickness: 0.2, height: null, bulge, exterior: true, lockedLength: null };
}

function plan(corners: [string, number, number][], walls: Wall[]): Plan {
  return { ...EMPTY_PLAN, corners: corners.map(([id, x, y]) => ({ id, x, y })), walls };
}

describe("detectRooms", () => {
  it("finds one room in a closed rectangle and ignores the outside", () => {
    const p = plan(
      [
        ["a", 0, 0],
        ["b", 4, 0],
        ["c", 4, 3],
        ["d", 0, 3],
      ],
      [wall("1", "a", "b"), wall("2", "b", "c"), wall("3", "c", "d"), wall("4", "d", "a")],
    );
    const rooms = detectRooms(p);
    expect(rooms).toHaveLength(1);
    expect(rooms[0]?.area).toBeCloseTo(12);
  });

  it("splits a rectangle by an inner wall into two rooms", () => {
    const p = plan(
      [
        ["a", 0, 0],
        ["m", 2, 0],
        ["b", 4, 0],
        ["c", 4, 3],
        ["n", 2, 3],
        ["d", 0, 3],
      ],
      [
        wall("1", "a", "m"),
        wall("2", "m", "b"),
        wall("3", "b", "c"),
        wall("4", "c", "n"),
        wall("5", "n", "d"),
        wall("6", "d", "a"),
        wall("7", "m", "n"),
      ],
    );
    const rooms = detectRooms(p);
    expect(rooms).toHaveLength(2);
    expect(totalArea(rooms)).toBeCloseTo(12);
  });

  it("finds nothing in an open chain", () => {
    const p = plan(
      [
        ["a", 0, 0],
        ["b", 4, 0],
        ["c", 4, 3],
      ],
      [wall("1", "a", "b"), wall("2", "b", "c")],
    );
    expect(detectRooms(p)).toHaveLength(0);
  });

  it("counts the bay of a curved wall", () => {
    const straight = plan(
      [
        ["a", 0, 0],
        ["b", 4, 0],
        ["c", 4, 4],
        ["d", 0, 4],
      ],
      [wall("1", "a", "b"), wall("2", "b", "c"), wall("3", "c", "d"), wall("4", "d", "a")],
    );
    // A semicircle bulging outwards (up, above y=0) adds half a circle of radius 2.
    const bay = { ...straight, walls: [wall("1", "a", "b", -2), ...straight.walls.slice(1)] };
    const outward = detectRooms(bay)[0]?.area ?? 0;
    const inward =
      detectRooms({ ...straight, walls: [wall("1", "a", "b", 2), ...straight.walls.slice(1)] })[0]?.area ?? 0;
    expect(Math.max(outward, inward)).toBeCloseTo(16 + Math.PI * 2, 1);
    expect(Math.min(outward, inward)).toBeCloseTo(16 - Math.PI * 2, 1);
  });

  it("keeps a dangling wall inside a room from breaking it", () => {
    const p = plan(
      [
        ["a", 0, 0],
        ["b", 4, 0],
        ["c", 4, 3],
        ["d", 0, 3],
        ["e", 2, 1],
      ],
      [
        wall("1", "a", "b"),
        wall("2", "b", "c"),
        wall("3", "c", "d"),
        wall("4", "d", "a"),
        wall("5", "b", "e"),
      ],
    );
    const rooms = detectRooms(p);
    expect(rooms).toHaveLength(1);
    expect(rooms[0]?.area).toBeCloseTo(12);
  });
});

describe("totalArea with counted shares", () => {
  it("counts a balcony a quarter", () => {
    let sketch = addRoomRectangle(EMPTY_PLAN, { x: 0, y: 0 }, { x: 5, y: 4 }, 0.1, 0.05);
    sketch = addRoomRectangle(sketch, { x: 5, y: 0 }, { x: 7, y: 4 }, 0.1, 0.05);
    const before = detectRooms(sketch);
    const balcony = before.find((r) => Math.abs(r.area - 8) < 0.01);
    expect(balcony).toBeDefined();
    sketch = updateRoom(sketch, balcony?.label ?? { x: 0, y: 0 }, { countedShare: 0.25 });
    const rooms = detectRooms(sketch);
    expect(rooms.find((r) => Math.abs(r.area - 8) < 0.01)?.share).toBe(0.25);
    expect(totalArea(rooms)).toBeCloseTo(20 + 8 * 0.25);
  });
});
