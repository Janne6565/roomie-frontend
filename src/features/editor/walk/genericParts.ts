import { boardCount, doorCount, itemShape, type Shape, seatCount } from "@/domain/catalogue";
import type { Item } from "@/domain/types";

/**
 * A generic item as simple solids in its own frame: x across the width, y up from the floor,
 * z from the back (-depth/2) to the front. Everything is derived from the item's size, so the
 * model stretches the way the real thing would: more cushions, more shelves, more doors.
 */
export type Part =
  | {
      readonly kind: "box";
      readonly x: [number, number];
      readonly y: [number, number];
      readonly z: [number, number];
      readonly color: string;
      readonly glass?: boolean;
    }
  | {
      readonly kind: "cyl";
      readonly x: number;
      readonly z: number;
      readonly y: [number, number];
      readonly r: number;
      readonly rTop?: number;
      readonly color: string;
    }
  | {
      readonly kind: "ball";
      readonly x: number;
      readonly y: number;
      readonly z: number;
      readonly r: number;
      readonly color: string;
    };

const DARK = "#3A3835";
const WOOD = "#B89A78";
const WHITE = "#F6F4F0";
const METAL = "#9A9894";

export function shade(hex: string, amount: number): string {
  const n = Number.parseInt(hex.slice(1), 16);
  const c = (v: number) => Math.max(0, Math.min(255, Math.round(v + amount * 255)));
  return `#${[(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => c(v).toString(16).padStart(2, "0")).join("")}`;
}

/** `bare`: a bed with a separate mattress on it is drawn as the frame alone. */
export function genericParts(
  item: Pick<Item, "type" | "width" | "depth" | "height" | "color"> & Partial<Pick<Item, "source" | "shape">>,
  bare = false,
): Part[] {
  const shape: Shape =
    itemShape({ source: item.source ?? "generic", type: item.type, shape: item.shape }) ?? "sideboard";
  const w = item.width;
  const d = item.depth;
  const h = item.height;
  const c = item.color;
  const X: [number, number] = [-w / 2, w / 2];
  const Z: [number, number] = [-d / 2, d / 2];
  const box = (
    x: [number, number],
    y: [number, number],
    z: [number, number],
    color = c,
    glass = false,
  ): Part => ({ kind: "box", x, y, z, color, glass });
  const legs = (y1: number, inset: number, size: number, color: string): Part[] =>
    [
      [X[0] + inset, Z[0] + inset],
      [X[1] - inset - size, Z[0] + inset],
      [X[0] + inset, Z[1] - inset - size],
      [X[1] - inset - size, Z[1] - inset - size],
    ].map(([x, z]) =>
      box([x as number, (x as number) + size], [0, y1], [z as number, (z as number) + size], color),
    );

  switch (shape) {
    case "sofa":
    case "armchair": {
      const arm = Math.min(0.2, w * 0.12);
      const back = Math.min(0.22, d * 0.28);
      const seats = shape === "sofa" ? seatCount(w) : 1;
      const seatW = (w - 2 * arm) / seats;
      const seatTop = Math.min(0.46, h * 0.56);
      return [
        box(X, [0.06, 0.22], Z, shade(c, -0.08)),
        box(X, [0.06, h], [Z[0], Z[0] + back]),
        box([X[0], X[0] + arm], [0.06, Math.min(h, seatTop + 0.2)], Z),
        box([X[1] - arm, X[1]], [0.06, Math.min(h, seatTop + 0.2)], Z),
        ...Array.from({ length: seats }, (_, i) =>
          box(
            [X[0] + arm + i * seatW + 0.008, X[0] + arm + (i + 1) * seatW - 0.008],
            [0.22, seatTop],
            [Z[0] + back, Z[1] - 0.02],
            shade(c, 0.04),
          ),
        ),
        ...legs(0.06, 0.04, 0.04, DARK),
      ];
    }
    case "cornerSofa": {
      // Chaise on the +x side, like the plan symbol in ItemTopView: back along the rear and
      // the chaise's outer side, one arm on the open -x end. Mirroring flips both views alike.
      const back = 0.22;
      const seat = Math.min(0.95, d * 0.55);
      return [
        box(X, [0.06, 0.42], [Z[0], Z[0] + seat], shade(c, 0.02)),
        box([X[1] - seat, X[1]], [0.06, 0.42], [Z[0] + seat, Z[1]], shade(c, 0.02)),
        box(X, [0.06, h], [Z[0], Z[0] + back]),
        box([X[1] - back, X[1]], [0.06, h], Z),
        box([X[0], X[0] + 0.18], [0.06, 0.62], [Z[0], Z[0] + seat]),
      ];
    }
    case "chair": {
      const seat = Math.min(0.46, h * 0.56);
      return [
        box(X, [seat - 0.04, seat], Z),
        box(X, [seat, h], [Z[0], Z[0] + 0.03]),
        ...legs(seat - 0.04, 0.02, 0.035, shade(c, -0.1)),
      ];
    }
    case "stool":
      return [{ kind: "cyl", x: 0, z: 0, y: [0, h], r: Math.min(w, d) / 2, color: c }];
    case "bench":
      return [
        box(X, [h - 0.05, h], Z),
        box([X[0] + 0.04, X[0] + 0.08], [0, h - 0.05], Z),
        box([X[1] - 0.08, X[1] - 0.04], [0, h - 0.05], Z),
      ];
    case "bed": {
      if (bare)
        return [
          box(X, [0.08, 0.32], Z, WOOD),
          box(X, [0, h], [Z[0], Z[0] + 0.07], WOOD),
          ...legs(0.08, 0.04, 0.05, DARK),
        ];
      const pillows = w > 1.3 ? 2 : 1;
      const pw = (w - 0.2) / pillows;
      return [
        box(X, [0.08, 0.32], Z, WOOD),
        box([X[0] + 0.03, X[1] - 0.03], [0.32, 0.52], [Z[0] + 0.08, Z[1] - 0.03], WHITE),
        box([X[0] + 0.02, X[1] - 0.02], [0.4, 0.56], [Z[0] + 0.7, Z[1] - 0.01], c),
        box(X, [0, h], [Z[0], Z[0] + 0.07], WOOD),
        ...Array.from({ length: pillows }, (_, i) =>
          box(
            [X[0] + 0.1 + i * pw + 0.03, X[0] + 0.1 + (i + 1) * pw - 0.03],
            [0.52, 0.64],
            [Z[0] + 0.14, Z[0] + 0.52],
            WHITE,
          ),
        ),
        ...legs(0.08, 0.04, 0.05, DARK),
      ];
    }
    case "mattress": {
      // A ticking body with a lighter quilted top a little inside the edge.
      const top = Math.min(0.03, h * 0.25);
      return [
        box(X, [0, h - top], Z, shade(c, -0.05)),
        box([X[0] + 0.01, X[1] - 0.01], [h - top, h], [Z[0] + 0.01, Z[1] - 0.01], c),
      ];
    }
    case "table":
    case "desk":
      return [
        box(X, [h - 0.035, h], Z),
        ...legs(h - 0.035, 0.04, 0.045, shade(c, -0.12)),
        ...(shape === "desk"
          ? [
              box(
                [X[1] - Math.min(0.45, w * 0.3), X[1] - 0.04],
                [0.12, h - 0.035],
                [Z[0] + 0.04, Z[1] - 0.04],
                shade(c, -0.04),
              ),
            ]
          : []),
      ];
    case "roundTable":
      return [
        { kind: "cyl", x: 0, z: 0, y: [h - 0.035, h], r: Math.min(w, d) / 2, color: c },
        { kind: "cyl", x: 0, z: 0, y: [0.02, h - 0.035], r: 0.05, color: shade(c, -0.12) },
        { kind: "cyl", x: 0, z: 0, y: [0, 0.02], r: Math.min(w, d) / 4, color: shade(c, -0.12) },
      ];
    case "shelf": {
      const boards = boardCount(h);
      const gap = (h - 0.04) / boards;
      return [
        box([X[0], X[0] + 0.02], [0, h], Z),
        box([X[1] - 0.02, X[1]], [0, h], Z),
        box(X, [0, h], [Z[0], Z[0] + 0.01], shade(c, -0.05)),
        ...Array.from({ length: boards + 1 }, (_, i) =>
          box([X[0] + 0.02, X[1] - 0.02], [i * gap, i * gap + 0.02], Z),
        ),
      ];
    }
    case "wardrobe":
    case "sideboard": {
      const doors = doorCount(w);
      const base = shape === "sideboard" ? 0.12 : 0.05;
      const dw = w / doors;
      return [
        box(X, [base, h], [Z[0], Z[1] - 0.02]),
        ...Array.from({ length: doors }, (_, i) =>
          box(
            [X[0] + i * dw + 0.003, X[0] + (i + 1) * dw - 0.003],
            [base + 0.01, h - 0.01],
            [Z[1] - 0.02, Z[1]],
            shade(c, 0.03),
          ),
        ),
        ...Array.from({ length: doors }, (_, i) =>
          box(
            [X[0] + i * dw + (i % 2 ? 0.04 : dw - 0.06), X[0] + i * dw + (i % 2 ? 0.06 : dw - 0.04)],
            [h * 0.5 - 0.08, h * 0.5 + 0.08],
            [Z[1], Z[1] + 0.02],
            METAL,
          ),
        ),
        ...(shape === "sideboard"
          ? legs(base, 0.05, 0.03, DARK)
          : [box(X, [0, base], [Z[0], Z[1] - 0.06], shade(c, -0.15))]),
      ];
    }
    case "rug":
      return [box(X, [0, 0.008], Z)];
    case "roundRug":
      return [{ kind: "cyl", x: 0, z: 0, y: [0, 0.008], r: Math.min(w, d) / 2, color: c }];
    case "floorLamp":
      return [
        { kind: "cyl", x: 0, z: 0, y: [0, 0.03], r: Math.min(w, d) * 0.4, color: DARK },
        { kind: "cyl", x: 0, z: 0, y: [0.03, h - 0.3], r: 0.012, color: DARK },
        {
          kind: "cyl",
          x: 0,
          z: 0,
          y: [h - 0.32, h],
          r: Math.min(w, d) * 0.3,
          rTop: Math.min(w, d) * 0.2,
          color: c,
        },
      ];
    case "pendant":
      return [
        { kind: "cyl", x: 0, z: 0, y: [0, h], r: Math.min(w, d) / 2, rTop: Math.min(w, d) / 6, color: c },
        { kind: "cyl", x: 0, z: 0, y: [h, h + 0.6], r: 0.004, color: DARK },
      ];
    case "counter":
    case "stove":
    case "sink": {
      const top: Part[] =
        shape === "stove"
          ? [box([X[0] + 0.04, X[1] - 0.04], [h, h + 0.005], [Z[0] + 0.05, Z[1] - 0.05], DARK)]
          : shape === "sink"
            ? [
                box(
                  [-Math.min(0.25, w / 3), Math.min(0.25, w / 3)],
                  [h, h + 0.004],
                  [Z[0] + 0.1, Z[1] - 0.12],
                  METAL,
                ),
              ]
            : [];
      return [
        box(X, [0, 0.1], [Z[0], Z[1] - 0.06], DARK),
        box(X, [0.1, h - 0.04], [Z[0], Z[1] - 0.02]),
        box(X, [h - 0.04, h], Z, "#D9D3C8"),
        ...top,
      ];
    }
    case "fridge":
      return [
        box(X, [0, h], [Z[0], Z[1] - 0.03]),
        box(X, [0.01, h * 0.62], [Z[1] - 0.03, Z[1]], shade(c, 0.03)),
        box(X, [h * 0.63, h - 0.01], [Z[1] - 0.03, Z[1]], shade(c, 0.03)),
      ];
    case "bathtub":
      return [
        box(X, [0, 0.08], Z),
        box([X[0], X[0] + 0.07], [0, h], Z),
        box([X[1] - 0.07, X[1]], [0, h], Z),
        box(X, [0, h], [Z[0], Z[0] + 0.07]),
        box(X, [0, h], [Z[1] - 0.07, Z[1]]),
      ];
    case "shower":
      return [
        box(X, [0, 0.05], Z, WHITE),
        box(X, [0.05, h], [Z[1] - 0.01, Z[1]], "#CFE3EA", true),
        box([X[1] - 0.01, X[1]], [0.05, h], Z, "#CFE3EA", true),
      ];
    case "toilet":
      return [
        box([-w / 2, w / 2], [0.4, 0.78], [Z[0], Z[0] + 0.18]),
        {
          kind: "cyl",
          x: 0,
          z: Z[0] + 0.18 + (d - 0.18) / 2,
          y: [0, 0.4],
          r: Math.min(w / 2, (d - 0.18) / 2),
          color: c,
        },
      ];
    case "washbasin":
      return [
        box([X[0] + 0.03, X[1] - 0.03], [0.3, h - 0.12], [Z[0], Z[1] - 0.04], WOOD),
        box(X, [h - 0.12, h], Z),
      ];
    case "plant":
      return [
        {
          kind: "cyl",
          x: 0,
          z: 0,
          y: [0, Math.min(0.35, h * 0.3)],
          r: Math.min(w, d) * 0.3,
          rTop: Math.min(w, d) * 0.35,
          color: "#C9BBA6",
        },
        {
          kind: "ball",
          x: 0,
          y: Math.min(0.35, h * 0.3) + (h - Math.min(0.35, h * 0.3)) / 2,
          z: 0,
          r: Math.min(w, d, h * 0.7) / 2,
          color: c,
        },
      ];
    case "tv":
      return [box(X, [0, h], Z, DARK)];
  }
}
