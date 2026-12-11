import { useMemo } from "react";
import type { Room } from "@/domain/rooms";
import type { Item, Plan, Point } from "@/domain/types";
import type { EditorState } from "@/store/editorSlice";
import { FloorPatterns } from "../canvas/layers/FloorPatterns";
import { Floors } from "../canvas/layers/Floors";
import { openingFrames, wallShapes } from "../canvas/layers/geometryPaths";
import { Items } from "../canvas/layers/Items";
import { ItemTopView } from "../canvas/layers/ItemTopView";
import { OVER_IMAGE, Underlay } from "../canvas/layers/Underlay";
import { Walls } from "../canvas/layers/Walls";
import { fitToBed, itemFor, settle } from "./placement";

interface FurnishWorldProps {
  readonly plan: Plan;
  readonly rooms: readonly Room[];
  readonly selected: Item | null;
  readonly placing: EditorState["placing"];
  readonly pointer: Point | null;
  readonly rug: { start: Point; end: Point } | null;
  readonly clearance: boolean;
  readonly snapToWalls: boolean;
  /** Floor plan image to draw under the plan, or null to hide it. */
  readonly imageUrl: string | null;
}

const GHOST = { fill: "var(--accent-soft)", line: "var(--accent)", inner: "var(--accent-soft)" };
export const CLEARANCE = 0.6;

/** Floors with their finishes, furniture, walls, and the ghost of what is about to be placed. */
export function FurnishWorld({
  plan,
  rooms,
  selected,
  placing,
  pointer,
  rug,
  clearance,
  snapToWalls,
  imageUrl,
}: FurnishWorldProps) {
  const walls = useMemo(() => wallShapes(plan), [plan]);
  const openings = useMemo(() => openingFrames(plan), [plan]);
  const overImage = Boolean(plan.underlay && imageUrl);
  const ghost = placing && pointer ? itemFor(placing, pointer, (id) => id) : null;
  const settled = ghost ? settle(plan, fitToBed(plan, ghost), snapToWalls, false) : null;
  return (
    <>
      <FloorPatterns />
      {plan.underlay && imageUrl && (
        <Underlay underlay={{ ...plan.underlay, visible: true }} url={imageUrl} />
      )}
      <Floors rooms={rooms} finishes opacity={overImage ? OVER_IMAGE.floors : 1} />
      {clearance &&
        plan.items
          .filter((i) => i.height > 0.05)
          .map((i) => (
            <g
              key={`c${i.id}`}
              transform={`translate(${i.x} ${i.y}) rotate(${i.rotation})`}
              pointerEvents="none"
            >
              <rect
                x={-i.width / 2}
                y={i.depth / 2}
                width={i.width}
                height={CLEARANCE}
                fill="var(--accent)"
                fillOpacity={0.08}
                stroke="var(--accent)"
                strokeDasharray="4 4"
                strokeWidth={1}
                vectorEffect="non-scaling-stroke"
              />
            </g>
          ))}
      <Items items={plan.items} selectedId={selected?.id ?? null} />
      <Walls walls={walls} openings={openings} opacity={overImage ? OVER_IMAGE.walls : 1} />
      {settled && (
        <g
          transform={`translate(${settled.x} ${settled.y}) rotate(${settled.rotation})`}
          opacity={0.75}
          pointerEvents="none"
        >
          <ItemTopView item={{ ...settled, id: "ghost" }} palette={GHOST} />
        </g>
      )}
      {rug && (
        <rect
          x={Math.min(rug.start.x, rug.end.x)}
          y={Math.min(rug.start.y, rug.end.y)}
          width={Math.abs(rug.end.x - rug.start.x)}
          height={Math.abs(rug.end.y - rug.start.y)}
          rx={0.04}
          fill="var(--accent-soft)"
          stroke="var(--accent)"
          strokeWidth={1.5}
          strokeDasharray="6 4"
          vectorEffect="non-scaling-stroke"
        />
      )}
    </>
  );
}
