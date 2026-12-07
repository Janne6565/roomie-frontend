import { dist } from "@/domain/geometry";
import { formatLength } from "@/lib/format";
import type { View } from "@/store/editorSlice";
import { Pill } from "../canvas/layers/Pill";
import { toScreen } from "../canvas/viewport";
import { useLayoutUi } from "./layoutUi";

/** The two reference points picked on the image while setting its scale. */
export function ScaleOverlay({ view, units }: { readonly view: View; readonly units: "m" | "cm" }) {
  const { scale } = useLayoutUi();
  if (!scale.a) return null;
  const a = toScreen(view, scale.a);
  const b = scale.b ? toScreen(view, scale.b) : null;
  return (
    <g pointerEvents="none">
      {b && (
        <line
          x1={a.x}
          y1={a.y}
          x2={b.x}
          y2={b.y}
          stroke="var(--accent)"
          strokeWidth={2.5}
          strokeDasharray="6 5"
        />
      )}
      {[a, b].map(
        (p, i) =>
          p && (
            <circle
              key={i === 0 ? "a" : "b"}
              cx={p.x}
              cy={p.y}
              r={7}
              fill="var(--surface)"
              stroke="var(--accent)"
              strokeWidth={3}
            />
          ),
      )}
      {b && scale.a && scale.b && (
        <Pill
          x={(a.x + b.x) / 2}
          y={(a.y + b.y) / 2 - 18}
          text={formatLength(dist(scale.a, scale.b), units)}
          tone="soft"
        />
      )}
    </g>
  );
}
