import type { Underlay as UnderlayPlacement } from "@/domain/types";

/** How much of the plan stays opaque while the floor plan image is shown underneath it. */
export const OVER_IMAGE = { floors: 0.45, walls: 0.85 } as const;

/** The traced floor plan image, placed in plan metres. */
export function Underlay({
  underlay,
  url,
}: {
  readonly underlay: UnderlayPlacement;
  readonly url: string | null;
}) {
  if (!url || !underlay.visible) return null;
  const width = underlay.pixelWidth * underlay.metresPerPixel;
  const height = underlay.pixelHeight * underlay.metresPerPixel;
  return (
    <g
      transform={`translate(${underlay.x} ${underlay.y}) rotate(${underlay.rotation})`}
      opacity={underlay.opacity}
      pointerEvents="none"
    >
      <image
        href={url}
        x={0}
        y={0}
        width={width}
        height={height}
        preserveAspectRatio="none"
        style={{ imageRendering: "auto" }}
      />
    </g>
  );
}
