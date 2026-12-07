import { dist } from "@/domain/geometry";
import type { SnapResult } from "@/domain/snap";
import { formatLength } from "@/lib/format";
import type { View } from "@/store/editorSlice";
import { Pill } from "../../canvas/layers/Pill";
import { toScreen } from "../../canvas/viewport";
import type { WallDraft } from "./useWallTool";

/** Rubber-band wall from the last corner to the pointer, with its length and snap guides. */
interface WallDraftOverlayProps {
  readonly draft: WallDraft | null;
  readonly cursor: SnapResult | null;
  readonly view: View;
  readonly thickness: number;
  readonly units: "m" | "cm";
}

export function WallDraftOverlay({ draft, cursor, view, thickness, units }: WallDraftOverlayProps) {
  if (!draft) {
    if (!cursor) return null;
    const p = toScreen(view, cursor.point);
    return (
      <circle
        cx={p.x}
        cy={p.y}
        r={cursor.kind === "corner" || cursor.kind === "wall" ? 8 : 5}
        fill="var(--surface)"
        stroke="var(--accent)"
        strokeWidth={2.5}
        pointerEvents="none"
      />
    );
  }
  const from = toScreen(view, draft.from.point);
  const preview = draft.preview;
  return (
    <g pointerEvents="none">
      <circle cx={from.x} cy={from.y} r={7} fill="var(--surface)" stroke="var(--accent)" strokeWidth={3} />
      {preview && (
        <>
          <line
            x1={from.x}
            y1={from.y}
            x2={toScreen(view, preview.point).x}
            y2={toScreen(view, preview.point).y}
            stroke="var(--wall)"
            strokeOpacity={0.45}
            strokeWidth={Math.max(2, thickness * view.zoom)}
            strokeLinecap="square"
          />
          {preview.kind === "angle" && (
            <Guide view={view} from={draft.from.point} angle={preview.angle ?? 0} />
          )}
          <circle
            cx={toScreen(view, preview.point).x}
            cy={toScreen(view, preview.point).y}
            r={preview.kind === "corner" ? 9 : 6}
            fill={preview.kind === "corner" ? "var(--accent)" : "var(--surface)"}
            stroke="var(--accent)"
            strokeWidth={3}
          />
          <Pill
            x={(from.x + toScreen(view, preview.point).x) / 2}
            y={(from.y + toScreen(view, preview.point).y) / 2 - 22}
            text={`${formatLength(dist(draft.from.point, preview.point), units)}${preview.angle !== undefined ? ` · ${((preview.angle % 360) + 360) % 360}°` : ""}`}
            tone="accent"
          />
        </>
      )}
    </g>
  );
}

function Guide({
  view,
  from,
  angle,
}: {
  readonly view: View;
  readonly from: { x: number; y: number };
  readonly angle: number;
}) {
  const r = (angle * Math.PI) / 180;
  const far = 4000 / view.zoom;
  const a = toScreen(view, { x: from.x - Math.cos(r) * far, y: from.y - Math.sin(r) * far });
  const b = toScreen(view, { x: from.x + Math.cos(r) * far, y: from.y + Math.sin(r) * far });
  return (
    <line
      x1={a.x}
      y1={a.y}
      x2={b.x}
      y2={b.y}
      stroke="var(--accent)"
      strokeWidth={1.2}
      strokeDasharray="4 6"
      opacity={0.7}
    />
  );
}
