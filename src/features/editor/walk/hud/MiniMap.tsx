import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { FLOOR_MATERIALS } from "@/domain/catalogue";
import { polyPath, wallShapes } from "../../canvas/layers/geometryPaths";
import type { WalkData } from "../useWalkData";

export function MiniMap({
  data,
  x,
  z,
  yaw,
}: {
  readonly data: WalkData;
  readonly x: number;
  readonly z: number;
  readonly yaw: number;
}) {
  const { t } = useTranslation();
  const b = data.bounds;
  const pad = 0.8;
  const walls = useMemo(() => wallShapes(data.plan), [data.plan]);
  const heading = (-yaw * 180) / Math.PI;
  const size = Math.max(b.maxX - b.minX, b.maxY - b.minY) / 18;
  return (
    <figure className="absolute right-5 bottom-5 m-0 w-[248px] overflow-hidden rounded-2xl bg-hud shadow-card backdrop-blur-md max-md:hidden">
      <figcaption className="flex justify-between px-3 pt-[9px] text-xs font-semibold text-ink2">
        {t("walk.miniMap")}
        <span className="font-mono text-[11px] font-normal text-muted">N ↑</span>
      </figcaption>
      <div className="h-[176px] px-2.5 pt-1.5 pb-2.5">
        <svg
          viewBox={`${b.minX - pad} ${b.minY - pad} ${b.maxX - b.minX + 2 * pad} ${b.maxY - b.minY + 2 * pad}`}
          width="100%"
          height="100%"
          preserveAspectRatio="xMidYMid meet"
          role="img"
          aria-label={t("walk.miniMapLabel")}
        >
          {data.rooms.map((r) => (
            <path
              key={r.key}
              d={polyPath(r.polygon, true)}
              fill={FLOOR_MATERIALS.find((m) => m.id === r.floor)?.hex ?? "#E3CFAF"}
              opacity={0.7}
            />
          ))}
          {walls.map((w) => (
            <path key={w.wall.id} d={w.d} fill="none" stroke="var(--wall)" strokeWidth={w.wall.thickness} />
          ))}
          <g transform={`translate(${x} ${z}) rotate(${heading})`}>
            <path
              d={`M0 0 L${-size * 1.6} ${size * 3.2} A${size * 3.6} ${size * 3.6} 0 0 0 ${size * 1.6} ${size * 3.2} Z`}
              fill="var(--accent)"
              opacity={0.25}
              transform="rotate(180)"
            />
            <circle r={size} fill="var(--accent)" stroke="var(--surface)" strokeWidth={size * 0.35} />
          </g>
        </svg>
      </div>
    </figure>
  );
}
