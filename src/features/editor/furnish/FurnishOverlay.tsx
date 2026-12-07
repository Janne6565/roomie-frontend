import { itemCorners } from "@/domain/furnish";
import type { Room } from "@/domain/rooms";
import type { Item, Plan, Point } from "@/domain/types";
import { formatCm } from "@/lib/format";
import type { View } from "@/store/editorSlice";
import { RoomLabels } from "../canvas/layers/Labels";
import { Pill } from "../canvas/layers/Pill";
import { toScreen } from "../canvas/viewport";
import { MeasureOverlay } from "../layout/tools/ToolOverlays";
import { itemHandles } from "./useFurnishTools";

interface FurnishOverlayProps {
  readonly view: View;
  readonly plan: Plan;
  readonly rooms: readonly Room[];
  readonly selected: Item | null;
  readonly units: "m" | "cm";
  readonly measure: { a: Point; b: Point } | null;
  readonly overlapIds: readonly string[];
}

/** Room names, the selected item's outline, size pills and handles, overlaps in red. */
export function FurnishOverlay({
  view,
  plan,
  rooms,
  selected,
  units,
  measure,
  overlapIds,
}: FurnishOverlayProps) {
  return (
    <>
      <RoomLabels rooms={rooms} view={view} showArea={false} />
      {overlapIds.map((id) => {
        const other = plan.items.find((i) => i.id === id);
        if (!other) return null;
        const pts = itemCorners(other).map((p) => toScreen(view, p));
        return (
          <polygon
            key={id}
            points={pts.map((p) => `${p.x},${p.y}`).join(" ")}
            fill="var(--danger)"
            fillOpacity={0.12}
            stroke="var(--danger)"
            strokeWidth={1.5}
            strokeDasharray="5 4"
            pointerEvents="none"
          />
        );
      })}
      {selected && <SelectedItem item={selected} view={view} />}
      <MeasureOverlay line={measure} view={view} units={units} />
    </>
  );
}

function SelectedItem({ item, view }: { readonly item: Item; readonly view: View }) {
  const pts = itemCorners(item).map((p) => toScreen(view, p));
  const [bl, br, fr] = pts as [Point, Point, Point, Point];
  const h = itemHandles(item, view);
  const handle = (p: Point, key: string) => {
    const s = toScreen(view, p);
    return (
      <rect
        key={key}
        x={s.x - 5}
        y={s.y - 5}
        width={10}
        height={10}
        rx={2.5}
        fill="var(--surface)"
        stroke="var(--accent)"
        strokeWidth={2}
      />
    );
  };
  const rot = toScreen(view, h.rotate);
  const top = { x: (bl.x + br.x) / 2, y: (bl.y + br.y) / 2 };
  const side = { x: (br.x + fr.x) / 2, y: (br.y + fr.y) / 2 };
  return (
    <g pointerEvents="none">
      <polygon
        points={pts.map((p) => `${p.x},${p.y}`).join(" ")}
        fill="none"
        stroke="var(--accent)"
        strokeWidth={1.5}
      />
      {!item.locked && (
        <>
          <line x1={top.x} y1={top.y} x2={rot.x} y2={rot.y} stroke="var(--accent)" strokeWidth={1.5} />
          <circle cx={rot.x} cy={rot.y} r={6} fill="var(--accent)" stroke="var(--surface)" strokeWidth={2} />
          {handle(h.width, "w")}
          {handle(h.depth, "d")}
        </>
      )}
      <Pill x={top.x} y={top.y - 34} text={`${formatCm(item.width)} cm`} tone="accent" />
      <Pill x={side.x + 30} y={side.y} text={`${formatCm(item.depth)} cm`} tone="soft" />
    </g>
  );
}
