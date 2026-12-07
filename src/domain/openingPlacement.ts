import { cornerMap, dist } from "./geometry";
import { OPENING_DEFAULTS } from "./operations";
import type { OpeningKind, Plan } from "./types";

export interface OpeningPlacement {
  readonly wallId: string;
  readonly t: number;
  /** Metres along the wall. */
  readonly width: number;
  readonly fits: boolean;
}

/** Narrowest window the tool will stretch across a short wall (matches the panel's minimum width). */
const MIN_FILL_WIDTH = 0.3;

/**
 * Where a door, window or opening lands when the tool is clicked at `hitT` on a wall. Normally the
 * default width, centred on the click and snapped to 5 cm. A window on a wall too short for its
 * default width instead fills the wall's clear span: corner to corner, minus half the thickness of
 * the walls that meet it there, so the glass stops at their inner face.
 */
export function placeOpening(
  plan: Plan,
  wallId: string,
  hitT: number,
  kind: OpeningKind,
): OpeningPlacement | null {
  const wall = plan.walls.find((w) => w.id === wallId);
  const corners = cornerMap(plan);
  const a = wall && corners.get(wall.a);
  const b = wall && corners.get(wall.b);
  if (!wall || !a || !b) return null;
  const length = dist(a, b);
  if (length < 1e-3) return null;
  const width = OPENING_DEFAULTS[kind].width;
  if (length >= width + 0.1) {
    const margin = width / 2 / length;
    const t = Math.max(margin, Math.min(1 - margin, hitT));
    // Snap the centre to whole 5 cm along the wall.
    return { wallId, t: Math.round((t * length) / 0.05) * (0.05 / length), width, fits: true };
  }
  if (kind !== "window") return { wallId, t: 0.5, width, fits: false };
  const inset = (corner: string) =>
    Math.max(
      0,
      ...plan.walls
        .filter((w) => w.id !== wallId && (w.a === corner || w.b === corner))
        .map((w) => w.thickness / 2),
    );
  const from = inset(wall.a);
  const to = length - inset(wall.b);
  const span = to - from;
  if (span < MIN_FILL_WIDTH) return { wallId, t: 0.5, width: Math.max(span, 0), fits: false };
  return { wallId, t: (from + to) / 2 / length, width: span, fits: true };
}
