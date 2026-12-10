import {
  cornerMap,
  EPS,
  interiorPoint,
  pointInPolygon,
  signedArea,
  tangentOnWall,
  wallPolyline,
} from "./geometry";
import type { FloorMaterial, Plan, Point, RoomMeta } from "./types";

export interface Room {
  /** Stable while the walls around it stay: the sorted ids of its walls. */
  readonly key: string;
  readonly polygon: readonly Point[];
  readonly area: number;
  readonly label: Point;
  readonly wallIds: readonly string[];
  readonly meta: RoomMeta | null;
  readonly name: string;
  readonly floor: FloorMaterial;
  /** Share of `area` that counts towards the living area; below 1 for balconies and the like. */
  readonly share: number;
}

interface HalfEdge {
  readonly wallId: string;
  readonly from: string;
  readonly to: string;
  /** Direction leaving `from`, following the curve. */
  readonly angle: number;
  /** Centre line from `from` to `to`. */
  readonly points: readonly Point[];
}

const MIN_ROOM_AREA = 0.25;

let nameUnnamed = (n: number): string => `Room ${n}`;

/** How rooms without a name are called, "Room 3"; the app sets it from the current language. */
export function setUnnamedRoomName(name: (n: number) => string): void {
  nameUnnamed = name;
}

/**
 * Rooms are the bounded faces of the wall graph. Each wall is two half-edges; leaving every vertex
 * by the next half-edge clockwise from the one we arrived on walks each face exactly once. The
 * unbounded outer face of each connected group comes out with the opposite orientation and is
 * dropped. Curved walls contribute their sampled arc, so their areas are exact enough.
 */
export function detectRooms(plan: Plan): Room[] {
  const corners = cornerMap(plan);
  const outgoing = new Map<string, HalfEdge[]>();
  for (const wall of plan.walls) {
    const a = corners.get(wall.a);
    const b = corners.get(wall.b);
    if (!a || !b || wall.a === wall.b) continue;
    const line = wallPolyline(a, b, wall.bulge, 16);
    const ta = tangentOnWall(a, b, wall.bulge, 0);
    const tb = tangentOnWall(a, b, wall.bulge, 1);
    push(outgoing, wall.a, {
      wallId: wall.id,
      from: wall.a,
      to: wall.b,
      angle: Math.atan2(ta.y, ta.x),
      points: line,
    });
    push(outgoing, wall.b, {
      wallId: wall.id,
      from: wall.b,
      to: wall.a,
      angle: Math.atan2(-tb.y, -tb.x),
      points: [...line].reverse(),
    });
  }
  for (const list of outgoing.values()) list.sort((m, n) => m.angle - n.angle);

  const visited = new Set<HalfEdge>();
  const rooms: Room[] = [];
  for (const list of outgoing.values()) {
    for (const start of list) {
      if (visited.has(start)) continue;
      const cycle: HalfEdge[] = [];
      let edge: HalfEdge | undefined = start;
      let guard = 0;
      while (edge && !visited.has(edge) && guard++ < 10_000) {
        visited.add(edge);
        cycle.push(edge);
        edge = nextEdge(outgoing, edge);
      }
      if (edge !== start || cycle.length < 2) continue;
      const polygon = cycle.flatMap((e) => e.points.slice(0, -1));
      const area = signedArea(polygon);
      // Bounded faces come out clockwise on screen (positive in y-down); the outer face negative.
      if (area < MIN_ROOM_AREA) continue;
      const wallIds = [...new Set(cycle.map((e) => e.wallId))].sort();
      rooms.push({
        key: wallIds.join("|"),
        polygon,
        area,
        label: interiorPoint(polygon),
        wallIds,
        meta: null,
        name: "",
        floor: plan.defaultFloor,
        share: 1,
      });
    }
  }
  return attachMeta(plan, rooms);
}

/** At the vertex the edge arrives at, turn to the next outgoing edge clockwise from the way back. */
function nextEdge(outgoing: Map<string, HalfEdge[]>, edge: HalfEdge): HalfEdge | undefined {
  const list = outgoing.get(edge.to);
  if (!list || list.length === 0) return undefined;
  const back = list.findIndex((e) => e.wallId === edge.wallId && e.to === edge.from);
  if (back < 0) return undefined;
  // Sorted by angle ascending, which in y-down coordinates is clockwise on screen; the previous
  // entry is the tightest turn the other way, which keeps the face on our right-hand side.
  return list[(back - 1 + list.length) % list.length];
}

function attachMeta(plan: Plan, rooms: Room[]): Room[] {
  const sorted = [...rooms].sort((m, n) => m.label.y - n.label.y || m.label.x - n.label.x);
  return sorted.map((room, index) => {
    const meta = plan.rooms.find((m) => pointInPolygon(m, room.polygon)) ?? null;
    return {
      ...room,
      meta,
      name: meta?.name ?? nameUnnamed(index + 1),
      floor: meta?.floor ?? plan.defaultFloor,
      share: meta?.countedShare ?? 1,
    };
  });
}

function push(map: Map<string, HalfEdge[]>, key: string, edge: HalfEdge): void {
  const list = map.get(key);
  if (list) list.push(edge);
  else map.set(key, [edge]);
}

/** The living area: each room's floor area times the share it counts with. */
export function totalArea(rooms: readonly Room[]): number {
  return rooms.reduce((sum, room) => sum + room.area * room.share, 0);
}

export function roomAt(rooms: readonly Room[], p: Point): Room | undefined {
  return rooms.find((room) => pointInPolygon(p, room.polygon));
}

export const isDegenerate = (area: number): boolean => area < EPS;
