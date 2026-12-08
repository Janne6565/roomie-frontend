import { bounds } from "@/domain/operations";
import type { Plan, Point } from "@/domain/types";
import type { View } from "@/store/editorSlice";

/** 100 % zoom: 60 screen pixels per metre. */
export const BASE_ZOOM = 60;
export const MIN_ZOOM = 8;
export const MAX_ZOOM = 600;

/** Size of the visible canvas, kept up to date by the canvas's ResizeObserver. */
export const canvasSize = { width: 800, height: 600 };

export const toScreen = (view: View, p: Point): Point => ({
  x: (p.x - view.x) * view.zoom,
  y: (p.y - view.y) * view.zoom,
});
export const toPlan = (view: View, p: Point): Point => ({
  x: view.x + p.x / view.zoom,
  y: view.y + p.y / view.zoom,
});

/** Zooms by `factor` keeping the plan point under `anchor` (screen) in place. */
export function zoomAround(
  view: View,
  factor: number,
  anchor: Point = { x: canvasSize.width / 2, y: canvasSize.height / 2 },
): View {
  const zoom = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, view.zoom * factor));
  const fixed = toPlan(view, anchor);
  return { zoom, x: fixed.x - anchor.x / zoom, y: fixed.y - anchor.y / zoom };
}

/** Largest zoom step from one wheel event, in pixel-delta units: one mouse-wheel notch, ~22 %. */
const WHEEL_ZOOM_STEP_MAX = 20;
const WHEEL_ZOOM_SENSITIVITY = 0.01;

/**
 * Zoom factor for a ⌘/Ctrl-wheel event. Trackpad pinches send many small deltas and pass through
 * unchanged; a mouse wheel sends ~100 per notch, which is capped so one notch is a gentle step
 * instead of nearly tripling the zoom. Line and page deltas (Firefox) are turned into pixels first.
 */
export function wheelZoomFactor(deltaY: number, deltaMode = 0): number {
  const pixels = deltaY * (deltaMode === 1 ? 16 : deltaMode === 2 ? 400 : 1);
  const step = Math.max(-WHEEL_ZOOM_STEP_MAX, Math.min(WHEEL_ZOOM_STEP_MAX, pixels));
  return Math.exp(-step * WHEEL_ZOOM_SENSITIVITY);
}

/** Two touch points on screen, as at the start and during a pinch. */
export interface Pinch {
  readonly a: Point;
  readonly b: Point;
}

/**
 * The view during a two-finger gesture: the plan point under the fingers' start midpoint stays
 * under their current midpoint, and the zoom follows the change in finger distance.
 */
export function pinchView(start: View, from: Pinch, to: Pinch): View {
  const spread = (p: Pinch) => Math.hypot(p.a.x - p.b.x, p.a.y - p.b.y);
  const mid = (p: Pinch): Point => ({ x: (p.a.x + p.b.x) / 2, y: (p.a.y + p.b.y) / 2 });
  const factor = spread(to) / (spread(from) || 1);
  const zoom = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, start.zoom * factor));
  const fixed = toPlan(start, mid(from));
  const now = mid(to);
  return { zoom, x: fixed.x - now.x / zoom, y: fixed.y - now.y / zoom };
}

export function fitView(plan: Plan, size = canvasSize, padding = 80): View {
  const box = bounds(plan);
  if (!box)
    return { zoom: BASE_ZOOM, x: -size.width / 2 / BASE_ZOOM + 4, y: -size.height / 2 / BASE_ZOOM + 3 };
  const width = Math.max(1, box.maxX - box.minX);
  const height = Math.max(1, box.maxY - box.minY);
  const zoom = Math.min(
    MAX_ZOOM,
    Math.max(MIN_ZOOM, Math.min((size.width - 2 * padding) / width, (size.height - 2 * padding) / height)),
  );
  return {
    zoom,
    x: (box.minX + box.maxX) / 2 - size.width / 2 / zoom,
    y: (box.minY + box.maxY) / 2 - size.height / 2 / zoom,
  };
}
