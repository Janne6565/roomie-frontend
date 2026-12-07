import { useState } from "react";
import { cornerMap, dist } from "@/domain/geometry";
import { addOpening, OPENING_DEFAULTS } from "@/domain/operations";
import type { OpeningKind } from "@/domain/types";
import { hitWall } from "../hitTest";
import type { ToolBehaviour, ToolContext } from "./context";

export interface OpeningPreview {
  readonly wallId: string;
  readonly t: number;
  readonly fits: boolean;
}

/** Hover a wall to preview a door, window or opening; click to put it there. */
export function useOpeningTool(
  ctx: ToolContext,
  kind: OpeningKind,
): ToolBehaviour & { preview: OpeningPreview | null } {
  const [preview, setPreview] = useState<OpeningPreview | null>(null);

  const locate = (p: { x: number; y: number }): OpeningPreview | null => {
    const hit = hitWall(ctx.plan, p, ctx.tolerance * 2);
    if (!hit) return null;
    const wall = ctx.plan.walls.find((w) => w.id === hit.id);
    const corners = cornerMap(ctx.plan);
    const a = wall && corners.get(wall.a);
    const b = wall && corners.get(wall.b);
    if (!wall || !a || !b) return null;
    const length = dist(a, b);
    const width = OPENING_DEFAULTS[kind].width;
    const margin = width / 2 / length;
    let t = Math.max(margin, Math.min(1 - margin, hit.t));
    // Snap the centre to whole 5 cm along the wall.
    t = Math.round((t * length) / 0.05) * (0.05 / length);
    return { wallId: wall.id, t, fits: length >= width + 0.1 };
  };

  return {
    preview,
    handlers: {
      cursor: preview ? (preview.fits ? "copy" : "not-allowed") : "crosshair",
      onMove: (e) => setPreview(locate(e.point)),
      onLeave: () => setPreview(null),
      onDown: (e) => {
        const target = locate(e.point);
        if (!target?.fits) return;
        const added = addOpening(ctx.plan, target.wallId, target.t, kind);
        ctx.edit(added.plan);
        ctx.select({ kind: "opening", id: added.openingId });
      },
    },
  };
}
