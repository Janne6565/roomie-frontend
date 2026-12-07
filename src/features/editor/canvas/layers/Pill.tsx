import type { ReactNode } from "react";

export type PillTone = "plain" | "quiet" | "accent" | "soft" | "dark";

const tones: Record<PillTone, { fill: string; stroke: string; text: string }> = {
  plain: { fill: "var(--surface)", stroke: "var(--line)", text: "var(--ink2)" },
  quiet: { fill: "var(--surface)", stroke: "var(--line2)", text: "var(--muted)" },
  accent: { fill: "var(--accent)", stroke: "none", text: "var(--on-accent)" },
  soft: { fill: "var(--accent-soft)", stroke: "var(--accent)", text: "var(--accent-ink)" },
  dark: { fill: "var(--ink)", stroke: "none", text: "var(--surface)" },
};

/** DM Mono at 12 px is ~7.2 px per glyph; good enough to size a pill without measuring text. */
export const pillWidth = (text: string, size = 12): number => text.length * size * 0.6 + 18;

interface PillProps {
  readonly x: number;
  readonly y: number;
  readonly text: string;
  readonly tone?: PillTone;
  readonly rotate?: number;
  readonly size?: number;
  readonly icon?: ReactNode;
}

/** A rounded measurement label in screen pixels, centred on (x, y). */
export function Pill({ x, y, text, tone = "plain", rotate = 0, size = 12, icon }: PillProps) {
  const style = tones[tone];
  const width = pillWidth(text, size) + (icon ? 16 : 0);
  const height = size + 10;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rotate})`} pointerEvents="none">
      <rect
        x={-width / 2}
        y={-height / 2}
        width={width}
        height={height}
        rx={height / 2}
        fill={style.fill}
        stroke={style.stroke}
        strokeWidth={1}
      />
      {icon && <g transform={`translate(${-width / 2 + 7} ${-7})`}>{icon}</g>}
      <text
        x={icon ? 8 : 0}
        y={size * 0.36}
        textAnchor="middle"
        fontFamily="DM Mono, monospace"
        fontSize={size}
        fill={style.text}
      >
        {text}
      </text>
    </g>
  );
}
