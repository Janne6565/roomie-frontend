import {
  type DragEvent,
  type PointerEvent,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import type { Point } from "@/domain/types";
import { viewChanged } from "@/store/editorSlice";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import type { CanvasHandlers, CanvasPointerEvent } from "./PlanCanvas";
import { canvasSize, fitView, type Pinch, pinchView, toPlan, wheelZoomFactor, zoomAround } from "./viewport";

/** How long a lone touch waits for a second finger before it reaches the tool. */
const TOUCH_HOLD_MS = 90;
/** Movement that commits a lone touch to the tool before the wait is over. */
const TOUCH_SLOP_PX = 6;

export function usePlanCanvas(handlers: CanvasHandlers, onDropFile?: (file: File) => void) {
  const dispatch = useAppDispatch();
  const view = useAppSelector((s) => s.editor.view);
  const apartmentId = useAppSelector((s) => s.editor.apartmentId);
  const plan = useAppSelector((s) => s.editor.plan);
  const hostRef = useRef<HTMLElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const viewRef = useRef(view);
  viewRef.current = view;
  const [panning, setPanning] = useState(false);
  const pan = useRef<{ x: number; y: number; view: typeof view } | null>(null);
  const space = useRef(false);
  const fitted = useRef<string | null>(null);

  useLayoutEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    const observer = new ResizeObserver(([entry]) => {
      if (!entry) return;
      canvasSize.width = entry.contentRect.width;
      canvasSize.height = entry.contentRect.height;
    });
    observer.observe(host);
    canvasSize.width = host.clientWidth;
    canvasSize.height = host.clientHeight;
    return () => observer.disconnect();
  }, []);

  // Frame the plan once per opened apartment.
  useLayoutEffect(() => {
    if (!apartmentId || fitted.current === apartmentId) return;
    fitted.current = apartmentId;
    dispatch(viewChanged(fitView(plan)));
  }, [apartmentId, plan, dispatch]);

  // Wheel must be non-passive to stop the page from zooming on pinch.
  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const rect = svg.getBoundingClientRect();
      const anchor = { x: e.clientX - rect.left, y: e.clientY - rect.top };
      const current = viewRef.current;
      if (e.ctrlKey || e.metaKey) {
        dispatch(viewChanged(zoomAround(current, wheelZoomFactor(e.deltaY, e.deltaMode), anchor)));
      } else {
        const scale = e.deltaMode === 1 ? 16 : 1;
        dispatch(
          viewChanged({
            ...current,
            x: current.x + (e.deltaX * scale) / current.zoom,
            y: current.y + (e.deltaY * scale) / current.zoom,
          }),
        );
      }
    };
    svg.addEventListener("wheel", onWheel, { passive: false });
    return () => svg.removeEventListener("wheel", onWheel);
  }, [dispatch]);

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.code === "Space" && !(e.target instanceof HTMLInputElement)) space.current = true;
    };
    const up = (e: KeyboardEvent) => {
      if (e.code === "Space") space.current = false;
    };
    globalThis.addEventListener("keydown", down);
    globalThis.addEventListener("keyup", up);
    return () => {
      globalThis.removeEventListener("keydown", down);
      globalThis.removeEventListener("keyup", up);
    };
  }, []);

  const toEvent = useCallback((e: PointerEvent<SVGSVGElement>): CanvasPointerEvent => {
    const rect = e.currentTarget.getBoundingClientRect();
    const screen = { x: e.clientX - rect.left, y: e.clientY - rect.top };
    return {
      point: toPlan(viewRef.current, screen),
      screen,
      shift: e.shiftKey,
      alt: e.altKey,
      mod: e.metaKey || e.ctrlKey,
      button: e.button,
      detail: e.detail,
    };
  }, []);

  // Touch: a single finger drives the tool, two fingers pinch-zoom and pan. The tool only hears
  // about a touch once it is clearly not the start of a pinch (it moved, lifted or held a moment),
  // so a pinch never leaves a stray wall corner or selection behind.
  const handlersRef = useRef(handlers);
  handlersRef.current = handlers;
  const touches = useRef(new Map<number, Point>());
  const pinch = useRef<{ ids: [number, number]; from: Pinch; view: typeof view } | null>(null);
  /** Touches that took part in a pinch; their remaining events are ignored until lifted. */
  const ignored = useRef(new Set<number>());
  const pending = useRef<{ id: number; down: CanvasPointerEvent; timer: number } | null>(null);
  /** The touch currently driving the tool, with its last event to end it cleanly. */
  const toolTouch = useRef<{ id: number; last: CanvasPointerEvent } | null>(null);

  const localPoint = (e: PointerEvent<SVGSVGElement>): Point => {
    const rect = e.currentTarget.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  };

  const flushPending = () => {
    const p = pending.current;
    if (!p) return;
    pending.current = null;
    clearTimeout(p.timer);
    toolTouch.current = { id: p.id, last: p.down };
    // May run from a timer, so read the handlers of the latest render.
    handlersRef.current.onDown?.(p.down);
  };

  useEffect(() => () => clearTimeout(pending.current?.timer), []);

  const startPinch = () => {
    const [first, second] = [...touches.current.entries()];
    if (!first || !second) return;
    if (pending.current) {
      clearTimeout(pending.current.timer);
      pending.current = null;
    }
    if (toolTouch.current) {
      handlers.onUp?.(toolTouch.current.last);
      toolTouch.current = null;
    }
    handlers.onLeave?.();
    for (const id of touches.current.keys()) ignored.current.add(id);
    pinch.current = {
      ids: [first[0], second[0]],
      from: { a: first[1], b: second[1] },
      view: viewRef.current,
    };
  };

  const onTouchDown = (e: PointerEvent<SVGSVGElement>) => {
    touches.current.set(e.pointerId, localPoint(e));
    if (pinch.current) {
      ignored.current.add(e.pointerId);
      return;
    }
    if (touches.current.size >= 2) {
      startPinch();
      return;
    }
    const down = toEvent(e);
    pending.current = { id: e.pointerId, down, timer: window.setTimeout(flushPending, TOUCH_HOLD_MS) };
  };

  const onTouchMove = (e: PointerEvent<SVGSVGElement>) => {
    if (!touches.current.has(e.pointerId)) return;
    const screen = localPoint(e);
    touches.current.set(e.pointerId, screen);
    const p = pinch.current;
    if (p) {
      const a = touches.current.get(p.ids[0]);
      const b = touches.current.get(p.ids[1]);
      if (a && b) dispatch(viewChanged(pinchView(p.view, p.from, { a, b })));
      return;
    }
    if (ignored.current.has(e.pointerId)) return;
    const pend = pending.current;
    if (pend?.id === e.pointerId) {
      const moved = Math.hypot(screen.x - pend.down.screen.x, screen.y - pend.down.screen.y);
      if (moved < TOUCH_SLOP_PX) return;
      flushPending();
    }
    if (toolTouch.current?.id === e.pointerId) {
      const event = toEvent(e);
      toolTouch.current.last = event;
      handlers.onMove?.(event);
    }
  };

  const onTouchUp = (e: PointerEvent<SVGSVGElement>) => {
    touches.current.delete(e.pointerId);
    if (ignored.current.delete(e.pointerId)) {
      if (pinch.current?.ids.includes(e.pointerId)) pinch.current = null;
      return;
    }
    if (pending.current?.id === e.pointerId) flushPending();
    if (toolTouch.current?.id === e.pointerId) {
      toolTouch.current = null;
      handlers.onUp?.(toEvent(e));
    }
  };

  const onPointerDown = (e: PointerEvent<SVGSVGElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    if (e.pointerType === "touch") {
      onTouchDown(e);
      return;
    }
    if (e.button === 1 || e.button === 2 || (e.button === 0 && space.current)) {
      pan.current = { x: e.clientX, y: e.clientY, view: viewRef.current };
      setPanning(true);
      return;
    }
    handlers.onDown?.(toEvent(e));
  };

  const onPointerMove = (e: PointerEvent<SVGSVGElement>) => {
    if (e.pointerType === "touch") {
      onTouchMove(e);
      return;
    }
    if (pan.current) {
      const start = pan.current;
      dispatch(
        viewChanged({
          ...start.view,
          x: start.view.x - (e.clientX - start.x) / start.view.zoom,
          y: start.view.y - (e.clientY - start.y) / start.view.zoom,
        }),
      );
      return;
    }
    handlers.onMove?.(toEvent(e));
  };

  const onPointerUp = (e: PointerEvent<SVGSVGElement>) => {
    if (e.pointerType === "touch") {
      onTouchUp(e);
      return;
    }
    if (pan.current) {
      pan.current = null;
      setPanning(false);
      return;
    }
    handlers.onUp?.(toEvent(e));
  };

  const onDragOver = (e: DragEvent) => {
    if (onDropFile && e.dataTransfer.types.includes("Files")) e.preventDefault();
  };
  const onDrop = (e: DragEvent) => {
    const file = e.dataTransfer.files[0];
    if (!onDropFile || !file) return;
    e.preventDefault();
    onDropFile(file);
  };

  return {
    view,
    hostRef,
    svgRef,
    panning,
    onPointerDown,
    onPointerMove,
    onPointerUp,
    onPointerLeave: () => handlers.onLeave?.(),
    onDragOver,
    onDrop,
  };
}
