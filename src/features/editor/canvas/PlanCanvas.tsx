import type { ReactNode } from "react";
import type { Point } from "@/domain/types";
import type { View } from "@/store/editorSlice";
import { usePlanCanvas } from "./usePlanCanvas";

export interface CanvasPointerEvent {
  /** Plan coordinates in metres. */
  readonly point: Point;
  /** Screen coordinates relative to the canvas. */
  readonly screen: Point;
  readonly shift: boolean;
  readonly alt: boolean;
  readonly mod: boolean;
  readonly button: number;
  readonly detail: number;
}

export interface CanvasHandlers {
  readonly onDown?: (e: CanvasPointerEvent) => void;
  readonly onMove?: (e: CanvasPointerEvent) => void;
  readonly onUp?: (e: CanvasPointerEvent) => void;
  readonly onLeave?: () => void;
  readonly cursor?: string;
}

interface PlanCanvasProps {
  readonly label: string;
  readonly handlers: CanvasHandlers;
  /** Geometry drawn in plan metres (scaled with zoom). */
  readonly world: ReactNode;
  /** Labels and handles drawn in screen pixels on top, given the current view. */
  readonly overlay?: (view: View) => ReactNode;
  /** HTML floating over the canvas: toolbars, hints, toasts. */
  readonly children?: ReactNode;
  /** Files dropped onto the canvas (floor plan images). */
  readonly onDropFile?: (file: File) => void;
}

/** Dot spacings in plan metres; the first one at least MIN_DOT_GAP px apart on screen is used. */
const DOT_STEPS = [0.1, 0.25, 0.5, 1, 2.5, 5, 10, 25];
const MIN_DOT_GAP = 14;

/**
 * Dots pinned to whole plan distances, so they zoom and pan with the drawing instead of sliding
 * under it. Each dot sits in the middle of its tile, hence the half-tile shift.
 */
export function dotGrid(view: View): { backgroundSize: string; backgroundPosition: string } {
  const step = DOT_STEPS.find((s) => s * view.zoom >= MIN_DOT_GAP) ?? (DOT_STEPS.at(-1) as number);
  const size = step * view.zoom;
  const offset = (coord: number) => -coord * view.zoom - size / 2;
  return {
    backgroundSize: `${size}px ${size}px`,
    backgroundPosition: `${offset(view.x)}px ${offset(view.y)}px`,
  };
}

/**
 * The dotted drawing surface. Owns the view: two-finger scroll, two-finger touch or middle/space-drag pans, pinch (trackpad or touch)
 * or ⌘/Ctrl-scroll zooms around the pointer. Tools only ever see plan coordinates.
 */
export function PlanCanvas({ label, handlers, world, overlay, children, onDropFile }: PlanCanvasProps) {
  const c = usePlanCanvas(handlers, onDropFile);
  const { view } = c;
  return (
    <section
      aria-label={label}
      ref={c.hostRef}
      className="plan-canvas relative min-w-0 flex-[999_1_560px] overflow-hidden"
      style={dotGrid(view)}
      onDragOver={c.onDragOver}
      onDrop={c.onDrop}
    >
      <svg
        ref={c.svgRef}
        role="application"
        aria-label={label}
        className="absolute inset-0 block size-full touch-none select-none"
        style={{ cursor: c.panning ? "grabbing" : (handlers.cursor ?? "default") }}
        onPointerDown={c.onPointerDown}
        onPointerMove={c.onPointerMove}
        onPointerUp={c.onPointerUp}
        onPointerCancel={c.onPointerUp}
        onPointerLeave={c.onPointerLeave}
        onContextMenu={(e) => e.preventDefault()}
      >
        <g transform={`scale(${view.zoom}) translate(${-view.x} ${-view.y})`}>{world}</g>
        {overlay?.(view)}
      </svg>
      {children}
    </section>
  );
}
