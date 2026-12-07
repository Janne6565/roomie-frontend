import { useState } from "react";
import { type OpeningPlacement, placeOpening } from "@/domain/openingPlacement";
import { addOpening } from "@/domain/operations";
import type { OpeningKind } from "@/domain/types";
import { hitWall } from "../hitTest";
import type { ToolBehaviour, ToolContext } from "./context";

export type OpeningPreview = OpeningPlacement;

/** Hover a wall to preview a door, window or opening; click to put it there (see placeOpening). */
export function useOpeningTool(
  ctx: ToolContext,
  kind: OpeningKind,
): ToolBehaviour & { preview: OpeningPreview | null } {
  const [preview, setPreview] = useState<OpeningPreview | null>(null);

  const locate = (p: { x: number; y: number }): OpeningPreview | null => {
    const hit = hitWall(ctx.plan, p, ctx.tolerance * 2);
    return hit ? placeOpening(ctx.plan, hit.id, hit.t, kind) : null;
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
        const added = addOpening(ctx.plan, target.wallId, target.t, kind, target.width);
        ctx.edit(added.plan);
        ctx.select({ kind: "opening", id: added.openingId });
      },
    },
  };
}
