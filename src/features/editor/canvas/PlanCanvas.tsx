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

/**
 * The dotted drawing surface. Owns the view: two-finger scroll or middle/space-drag pans, pinch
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
      style={{ backgroundPosition: `${-view.x * view.zoom}px ${-view.y * view.zoom}px` }}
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
