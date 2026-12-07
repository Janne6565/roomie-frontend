import { useSearch } from "@tanstack/react-router";
import { type ReactNode, useEffect, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { detectRooms } from "@/domain/rooms";
import type { OpeningKind, Plan } from "@/domain/types";
import type { View } from "@/store/editorSlice";
import {
  type LayoutTool,
  layoutToolChosen,
  planEdited,
  pointerMoved,
  type Selection,
  selected,
} from "@/store/editorSlice";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { isTyping } from "../shell/keyboard";
import { HIT_PX } from "./hitTest";
import { LayoutOverlay } from "./LayoutOverlay";
import { LayoutWorld } from "./LayoutWorld";
import { LAYOUT_SHORTCUTS } from "./tools";
import type { ToolBehaviour, ToolContext } from "./tools/context";
import { useImageTool } from "./tools/useImageTool";
import { useMeasureTool } from "./tools/useMeasureTool";
import { useOpeningTool } from "./tools/useOpeningTool";
import { useRoomTool } from "./tools/useRoomTool";
import { useSelectTool } from "./tools/useSelectTool";
import { useTraceTool } from "./tools/useTraceTool";
import { useWallTool } from "./tools/useWallTool";
import type { UnderlayImage } from "./useUnderlayImage";

const OPENING_TOOLS: Partial<Record<LayoutTool, OpeningKind>> = {
  door: "door",
  window: "window",
  opening: "opening",
};

export function useLayoutMode(image: UnderlayImage) {
  const { t } = useTranslation();
  const dispatch = useAppDispatch();
  const search = useSearch({ strict: false }) as { start?: "image" | "area" };
  const editor = useAppSelector((s) => s.editor);
  const { plan, view, snapping, units, selection, newWallThickness } = editor;
  const tool = editor.layoutTool;
  const rooms = useMemo(() => detectRooms(plan), [plan]);

  useEffect(() => {
    if (search.start) dispatch(layoutToolChosen(search.start));
  }, [search.start, dispatch]);

  const ctx: ToolContext = {
    plan,
    rooms,
    view,
    snapping,
    units,
    selection,
    thickness: newWallThickness,
    tolerance: HIT_PX / view.zoom,
    edit: (next: Plan, history = "push") => dispatch(planEdited({ plan: next, history })),
    select: (next: Selection | null) => dispatch(selected(next)),
  };

  const select = useSelectTool(ctx);
  const wall = useWallTool(ctx);
  const room = useRoomTool(ctx);
  const openingKind = OPENING_TOOLS[tool] ?? "door";
  const opening = useOpeningTool(ctx, openingKind);
  const measure = useMeasureTool(ctx);
  const imageTool = useImageTool(ctx);
  const trace = useTraceTool(ctx, image);

  const active: ToolBehaviour =
    tool === "wall"
      ? wall
      : tool === "room"
        ? room
        : OPENING_TOOLS[tool]
          ? opening
          : tool === "measure"
            ? measure
            : tool === "image"
              ? imageTool
              : tool === "trace"
                ? trace
                : select;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (isTyping(e) || e.metaKey || e.ctrlKey || e.altKey) return;
      if (active.onKey?.(e)) {
        e.preventDefault();
        return;
      }
      const next = LAYOUT_SHORTCUTS[e.key.toLowerCase()];
      if (next) {
        e.preventDefault();
        dispatch(layoutToolChosen(next));
      }
    };
    globalThis.addEventListener("keydown", onKey);
    return () => globalThis.removeEventListener("keydown", onKey);
  }, [active, dispatch]);

  const handlers = {
    ...active.handlers,
    onMove: (e: Parameters<NonNullable<ToolBehaviour["handlers"]["onMove"]>>[0]) => {
      dispatch(pointerMoved(e.point));
      active.handlers.onMove?.(e);
    },
    onLeave: () => {
      dispatch(pointerMoved(null));
      active.handlers.onLeave?.();
    },
  };

  const world: ReactNode = (
    <LayoutWorld plan={plan} rooms={rooms} imageUrl={image.url} selection={selection} />
  );
  const overlay = (v: View) => (
    <LayoutOverlay
      view={v}
      plan={plan}
      rooms={rooms}
      tool={tool}
      units={units}
      selection={selection}
      thickness={newWallThickness}
      select={select}
      wall={wall}
      room={room}
      opening={opening}
      openingKind={openingKind}
      measure={measure}
    />
  );

  const info = selection
    ? t(`layout.selected.${selection.kind}`)
    : tool === "wall" && wall.draft
      ? t("layout.drawingHint")
      : t("layout.summary", { walls: plan.walls.length, rooms: rooms.length });

  return {
    tool,
    chooseTool: (next: LayoutTool) => dispatch(layoutToolChosen(next)),
    handlers,
    world,
    overlay,
    info,
    wall,
  };
}
