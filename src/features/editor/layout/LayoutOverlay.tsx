import { useMemo } from "react";
import type { Room } from "@/domain/rooms";
import type { OpeningKind, Plan } from "@/domain/types";
import type { LayoutTool, Selection, View } from "@/store/editorSlice";
import { wallShapes } from "../canvas/layers/geometryPaths";
import { RoomLabels, WallDimensions } from "../canvas/layers/Labels";
import { ScaleOverlay } from "./ScaleOverlay";
import { SelectionOverlay } from "./SelectionOverlay";
import { MeasureOverlay, OpeningPreviewOverlay, RectOverlay } from "./tools/ToolOverlays";
import type { useMeasureTool } from "./tools/useMeasureTool";
import type { useOpeningTool } from "./tools/useOpeningTool";
import type { useRoomTool } from "./tools/useRoomTool";
import type { useSelectTool } from "./tools/useSelectTool";
import type { useWallTool } from "./tools/useWallTool";
import { WallDraftOverlay } from "./tools/WallDraftOverlay";

interface LayoutOverlayProps {
  readonly view: View;
  readonly plan: Plan;
  readonly rooms: readonly Room[];
  readonly tool: LayoutTool;
  readonly units: "m" | "cm";
  readonly selection: Selection | null;
  readonly thickness: number;
  readonly select: ReturnType<typeof useSelectTool>;
  readonly wall: ReturnType<typeof useWallTool>;
  readonly room: ReturnType<typeof useRoomTool>;
  readonly opening: ReturnType<typeof useOpeningTool>;
  readonly openingKind: OpeningKind;
  readonly measure: ReturnType<typeof useMeasureTool>;
}

/** Screen-space layer: labels, measurements, handles and the active tool's preview. */
export function LayoutOverlay(p: LayoutOverlayProps) {
  const walls = useMemo(() => wallShapes(p.plan), [p.plan]);
  const selectedWall = p.selection?.kind === "wall" ? p.selection.id : null;
  return (
    <>
      <RoomLabels rooms={p.rooms} view={p.view} />
      <WallDimensions walls={walls} rooms={p.rooms} view={p.view} units={p.units} skip={selectedWall} />
      <SelectionOverlay
        plan={p.plan}
        selection={p.selection}
        hover={p.tool === "select" ? p.select.hover : null}
        view={p.view}
        units={p.units}
      />
      {p.tool === "wall" && (
        <WallDraftOverlay
          draft={p.wall.draft}
          cursor={p.wall.cursor}
          view={p.view}
          thickness={p.thickness}
          units={p.units}
        />
      )}
      {p.tool === "room" && <RectOverlay rect={p.room.rect} view={p.view} units={p.units} />}
      {(p.tool === "door" || p.tool === "window" || p.tool === "opening") && (
        <OpeningPreviewOverlay plan={p.plan} preview={p.opening.preview} kind={p.openingKind} view={p.view} />
      )}
      {p.tool === "measure" && <MeasureOverlay line={p.measure.line} view={p.view} units={p.units} />}
      {p.tool === "image" && <ScaleOverlay view={p.view} units={p.units} />}
    </>
  );
}
