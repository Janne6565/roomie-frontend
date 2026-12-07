import {
  type DragEvent,
  type PointerEvent,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { viewChanged } from "@/store/editorSlice";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import type { CanvasHandlers, CanvasPointerEvent } from "./PlanCanvas";
import { canvasSize, fitView, toPlan, zoomAround } from "./viewport";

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
        dispatch(viewChanged(zoomAround(current, Math.exp(-e.deltaY * 0.01), anchor)));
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

  const onPointerDown = (e: PointerEvent<SVGSVGElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    if (e.button === 1 || e.button === 2 || (e.button === 0 && space.current)) {
      pan.current = { x: e.clientX, y: e.clientY, view: viewRef.current };
      setPanning(true);
      return;
    }
    handlers.onDown?.(toEvent(e));
  };

  const onPointerMove = (e: PointerEvent<SVGSVGElement>) => {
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
