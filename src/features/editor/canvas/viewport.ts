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
