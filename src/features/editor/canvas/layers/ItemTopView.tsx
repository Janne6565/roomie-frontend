import type { ReactNode } from "react";
import { doorCount, itemShape, type Shape, seatCount } from "@/domain/catalogue";
import type { Item } from "@/domain/types";

const ns = { vectorEffect: "non-scaling-stroke" as const };

interface Palette {
  readonly fill: string;
  readonly line: string;
  readonly inner: string;
}

/**
 * Plan symbol of one item in local coordinates: centred, width along x, depth along y, the back
 * (against the wall) at y = -depth/2. Generic pieces (and IKEA products standing in as one) are
 * redrawn from their dimensions, so a stretched sofa gains cushions; other IKEA products are
 * drawn as their footprint.
 */
export function ItemTopView({ item, palette }: { readonly item: Item; readonly palette: Palette }) {
  const shape: Shape | "box" = itemShape(item) ?? "box";
  const w = item.width;
  const d = item.depth;
  const x0 = -w / 2;
  const y0 = -d / 2;
  const p = palette;
  const box = (
    x: number,
    y: number,
    bw: number,
    bh: number,
    r = 0.04,
    fill = p.fill,
    sw = 1.8,
  ): ReactNode => (
    <rect
      x={x}
      y={y}
      width={Math.max(0.001, bw)}
      height={Math.max(0.001, bh)}
      rx={Math.min(r, bw / 2, bh / 2)}
      fill={fill}
      stroke={p.line}
      strokeWidth={sw}
      {...ns}
    />
  );
  const line = (x1: number, y1: number, x2: number, y2: number, sw = 1.2): ReactNode => (
    <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={p.line} strokeWidth={sw} {...ns} />
  );

  switch (shape) {
    case "sofa": {
      const seats = seatCount(w);
      const arm = Math.min(0.2, w * 0.1);
      const back = Math.min(0.22, d * 0.25);
      const seatW = (w - 2 * arm) / seats;
      return (
        <g>
          {box(x0, y0, w, d, 0.06)}
          {line(x0 + arm, y0 + back, x0 + w - arm, y0 + back)}
          {line(x0 + arm, y0 + back, x0 + arm, y0 + d)}
          {line(x0 + w - arm, y0 + back, x0 + w - arm, y0 + d)}
          {Array.from({ length: seats - 1 }, (_, i) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: dividers are redrawn from a count, never reordered
            <g key={i}>
              {line(x0 + arm + seatW * (i + 1), y0 + back + 0.04, x0 + arm + seatW * (i + 1), y0 + d - 0.04)}
            </g>
          ))}
        </g>
      );
    }
    case "cornerSofa": {
      const arm = 0.18;
      const depth = Math.min(0.95, d * 0.55);
      return (
        <g>
          <path
            d={`M${x0} ${y0}H${x0 + w}V${y0 + d}H${x0 + w - depth}V${y0 + depth}H${x0}Z`}
            fill={p.fill}
            stroke={p.line}
            strokeWidth={1.8}
            strokeLinejoin="round"
            {...ns}
          />
          {line(x0, y0 + arm, x0 + w - arm, y0 + arm)}
          {line(x0 + w - arm, y0 + arm, x0 + w - arm, y0 + d)}
          {line(x0 + (w - depth) / 2, y0 + arm, x0 + (w - depth) / 2, y0 + depth)}
        </g>
      );
    }
    case "armchair":
      return (
        <g>
          {box(x0, y0, w, d, 0.12)}
          {box(x0 + w * 0.18, y0 + d * 0.26, w * 0.64, d * 0.66, 0.08, p.inner, 1.2)}
        </g>
      );
    case "chair":
      return (
        <g>
          {box(x0, y0 + d * 0.12, w, d * 0.88, 0.05)}
          {box(x0 + 0.02, y0, w - 0.04, d * 0.16, 0.03)}
        </g>
      );
    case "stool":
      return (
        <ellipse
          cx={0}
          cy={0}
          rx={w / 2}
          ry={d / 2}
          fill={p.fill}
          stroke={p.line}
          strokeWidth={1.8}
          {...ns}
        />
      );
    case "bench":
      return (
        <g>
          {box(x0, y0, w, d, 0.03)}
          {line(x0 + 0.04, 0, x0 + w - 0.04, 0)}
        </g>
      );
    case "bed": {
      const pillows = w > 1.2 ? 2 : 1;
      const pw = (w - 0.12 - (pillows - 1) * 0.08) / pillows;
      return (
        <g>
          {box(x0, y0, w, d, 0.05)}
          {Array.from({ length: pillows }, (_, i) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: dividers are redrawn from a count, never reordered
            <g key={i}>{box(x0 + 0.06 + i * (pw + 0.08), y0 + 0.08, pw, 0.36, 0.08, p.inner, 1.4)}</g>
          ))}
          {line(x0, y0 + d * 0.38, x0 + w, y0 + d * 0.38, 1.4)}
          {line(x0, y0 + d * 0.38, x0 + w * 0.45, y0 + d * 0.58)}
        </g>
      );
    }
    case "mattress":
      return (
        <g>
          {box(x0, y0, w, d, 0.06)}
          {box(x0 + 0.05, y0 + 0.05, w - 0.1, d - 0.1, 0.05, p.inner, 1)}
        </g>
      );
    case "table":
    case "desk":
      return (
        <g>
          {box(x0, y0, w, d, 0.03)}
          {shape === "desk" && line(x0 + w * 0.68, y0, x0 + w * 0.68, y0 + d)}
        </g>
      );
    case "roundTable":
      return (
        <ellipse
          cx={0}
          cy={0}
          rx={w / 2}
          ry={d / 2}
          fill={p.fill}
          stroke={p.line}
          strokeWidth={1.8}
          {...ns}
        />
      );
    case "shelf": {
      const n = Math.max(2, Math.round(w / 0.4));
      return (
        <g>
          {box(x0, y0, w, d, 0.01)}
          {Array.from({ length: n - 1 }, (_, i) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: dividers are redrawn from a count, never reordered
            <g key={i}>{line(x0 + (w * (i + 1)) / n, y0, x0 + (w * (i + 1)) / n, y0 + d)}</g>
          ))}
        </g>
      );
    }
    case "wardrobe":
    case "sideboard": {
      const doors = doorCount(w);
      return (
        <g>
          {box(x0, y0, w, d, 0.01)}
          {Array.from({ length: doors - 1 }, (_, i) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: dividers are redrawn from a count, never reordered
            <g key={i}>{line(x0 + (w * (i + 1)) / doors, y0, x0 + (w * (i + 1)) / doors, y0 + d)}</g>
          ))}
          {shape === "wardrobe" && line(x0 + 0.04, 0, x0 + w - 0.04, 0, 1)}
        </g>
      );
    }
    case "rug":
      return (
        <g>
          {box(x0, y0, w, d, 0.04, "var(--surface2)", 1.5)}
          <rect
            x={x0 + 0.08}
            y={y0 + 0.08}
            width={Math.max(0, w - 0.16)}
            height={Math.max(0, d - 0.16)}
            rx={0.02}
            fill="none"
            stroke={p.line}
            strokeWidth={1.2}
            strokeDasharray="3 5"
            {...ns}
          />
        </g>
      );
    case "roundRug":
      return (
        <g>
          <ellipse
            cx={0}
            cy={0}
            rx={w / 2}
            ry={d / 2}
            fill="var(--surface2)"
            stroke={p.line}
            strokeWidth={1.5}
            {...ns}
          />
          <ellipse
            cx={0}
            cy={0}
            rx={Math.max(0, w / 2 - 0.08)}
            ry={Math.max(0, d / 2 - 0.08)}
            fill="none"
            stroke={p.line}
            strokeWidth={1.2}
            strokeDasharray="3 5"
            {...ns}
          />
        </g>
      );
    case "floorLamp":
    case "pendant":
      return (
        <g>
          <ellipse
            cx={0}
            cy={0}
            rx={w / 2}
            ry={d / 2}
            fill={p.fill}
            stroke={p.line}
            strokeWidth={1.8}
            {...ns}
          />
          <circle cx={0} cy={0} r={Math.min(w, d) * 0.14} fill={p.line} />
        </g>
      );
    case "plant":
      return (
        <g>
          <ellipse
            cx={0}
            cy={0}
            rx={w / 2}
            ry={d / 2}
            fill={p.fill}
            stroke={p.line}
            strokeWidth={1.8}
            {...ns}
          />
          <path
            d={`M0 ${-d * 0.4}Q${w * 0.26} 0 0 ${d * 0.4}Q${-w * 0.26} 0 0 ${-d * 0.4}`}
            fill="none"
            stroke={p.line}
            strokeWidth={1.4}
            {...ns}
          />
        </g>
      );
    case "counter":
    case "stove":
    case "sink":
    case "fridge":
      return (
        <g>
          {box(x0, y0, w, d, 0.01)}
          {shape === "stove" &&
            [-1, 1].flatMap((sx) =>
              [-1, 1].map((sy) => (
                <circle
                  key={`${sx}${sy}`}
                  cx={sx * w * 0.22}
                  cy={sy * d * 0.2}
                  r={Math.min(w, d) * 0.13}
                  fill="none"
                  stroke={p.line}
                  strokeWidth={1.4}
                  {...ns}
                />
              )),
            )}
          {shape === "sink" && box(-w * 0.3, -d * 0.25, w * 0.6, d * 0.5, 0.06, p.inner, 1.4)}
          {shape === "fridge" && line(x0, y0 + d * 0.15, x0 + w, y0 + d * 0.15)}
        </g>
      );
    case "bathtub":
      return (
        <g>
          {box(x0, y0, w, d, 0.16)}
          {box(x0 + 0.08, y0 + 0.07, w - 0.16, d - 0.14, 0.24, p.inner, 1.4)}
        </g>
      );
    case "shower":
      return (
        <g>
          {box(x0, y0, w, d, 0.02)}
          {line(x0, y0, x0 + w, y0 + d, 1)}
          {line(x0 + w, y0, x0, y0 + d, 1)}
        </g>
      );
    case "toilet":
      return (
        <g>
          {box(x0, y0, w, d * 0.28, 0.03)}
          <ellipse
            cx={0}
            cy={y0 + d * 0.62}
            rx={w * 0.45}
            ry={d * 0.36}
            fill={p.fill}
            stroke={p.line}
            strokeWidth={1.8}
            {...ns}
          />
        </g>
      );
    case "washbasin":
      return (
        <g>
          {box(x0, y0, w, d, 0.06)}
          <ellipse
            cx={0}
            cy={d * 0.06}
            rx={w * 0.32}
            ry={d * 0.3}
            fill={p.inner}
            stroke={p.line}
            strokeWidth={1.4}
            {...ns}
          />
        </g>
      );
    case "tv":
      return box(x0, y0, w, d, 0.01, p.line, 1.2);
    default:
      return (
        <g>
          {box(x0, y0, w, d, 0.03)}
          {line(x0, y0, x0 + w, y0 + d, 1)}
          {line(x0 + w, y0, x0, y0 + d, 1)}
        </g>
      );
  }
}
