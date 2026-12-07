import { useEffect, useRef, useState } from "react";
import { cornerMap, dist } from "@/domain/geometry";
import { addWall, cornerAt } from "@/domain/operations";
import { type SnapResult, snapPoint } from "@/domain/snap";
import type { Plan, Point } from "@/domain/types";
import type { ToolBehaviour, ToolContext } from "./context";

export interface WallDraft {
  /** Where the current segment starts: an existing corner or a not-yet-placed point. */
  readonly from: { readonly point: Point; readonly cornerId: string | null };
  readonly preview: SnapResult | null;
  /** Length typed after pressing Tab, in the display unit. */
  readonly typed: string | null;
}

/**
 * Click to place corners, each click adds a wall from the previous one. Clicking an existing
 * corner joins it and ends the chain; Esc or a double click ends it too. Nothing is written to
 * the plan until the first wall exists, so an abandoned start leaves no stray corner.
 */
export function useWallTool(ctx: ToolContext): ToolBehaviour & {
  draft: WallDraft | null;
  cursor: SnapResult | null;
  setTyped: (value: string | null) => void;
  commitTyped: () => void;
} {
  const [draft, setDraft] = useState<WallDraft | null>(null);
  const [cursor, setCursor] = useState<SnapResult | null>(null);
  const draftRef = useRef(draft);
  draftRef.current = draft;
  const { plan, tolerance, snapping, thickness } = ctx;

  // Leaving the tool drops an unfinished segment.
  useEffect(() => () => setDraft(null), []);

  const snapAt = (p: Point, free: boolean): SnapResult =>
    snapPoint(plan, p, { ...snapping, tolerance, from: draftRef.current?.from.point, free });

  const place = (target: SnapResult, finishOnCorner: boolean) => {
    const current = draftRef.current;
    if (!current) {
      setDraft({
        from: { point: target.point, cornerId: target.cornerId ?? null },
        preview: null,
        typed: null,
      });
      return;
    }
    if (dist(current.from.point, target.point) < 0.05) return;
    let next: Plan = plan;
    let fromId = current.from.cornerId;
    if (!fromId) {
      const made = cornerAt(next, current.from.point, 0.001);
      next = made.plan;
      fromId = made.cornerId;
    }
    const end = target.cornerId
      ? { plan: next, cornerId: target.cornerId }
      : cornerAt(next, target.point, target.kind === "wall" ? 0.02 : 0.001);
    const joinedExisting = target.cornerId !== undefined || target.kind === "wall";
    const added = addWall(end.plan, fromId, end.cornerId, thickness);
    ctx.edit(added.plan);
    if (finishOnCorner && joinedExisting) {
      setDraft(null);
      if (added.wallId) ctx.select({ kind: "wall", id: added.wallId });
    } else {
      setDraft({
        from: { point: cornerMap(added.plan).get(end.cornerId) ?? target.point, cornerId: end.cornerId },
        preview: null,
        typed: null,
      });
    }
  };

  const commitTyped = () => {
    const current = draftRef.current;
    if (!current?.typed || !current.preview) return;
    const value = Number(current.typed.replace(",", "."));
    if (!Number.isFinite(value) || value <= 0) return;
    const metres = ctx.units === "cm" ? value / 100 : value;
    const from = current.from.point;
    const to = current.preview.point;
    const length = dist(from, to) || 1;
    const point = {
      x: from.x + ((to.x - from.x) / length) * metres,
      y: from.y + ((to.y - from.y) / length) * metres,
    };
    place({ point, kind: "none" }, false);
  };

  const onKey = (e: KeyboardEvent): boolean => {
    const current = draftRef.current;
    if (!current) return false;
    if (e.key === "Escape") {
      setDraft(null);
      return true;
    }
    if (e.key === "Tab" && current.preview) {
      setDraft({ ...current, typed: "" });
      return true;
    }
    return false;
  };

  return {
    draft,
    cursor,
    setTyped: (typed) => draftRef.current && setDraft({ ...draftRef.current, typed }),
    commitTyped,
    onKey,
    handlers: {
      cursor: "crosshair",
      onDown: (e) => {
        if (e.detail >= 2 && draftRef.current) {
          setDraft(null);
          return;
        }
        place(snapAt(e.point, e.shift), true);
      },
      onMove: (e) => {
        const current = draftRef.current;
        const preview = snapAt(e.point, e.shift);
        if (current && current.typed === null) setDraft({ ...current, preview });
        setCursor(preview);
      },
      onLeave: () => setCursor(null),
    },
  };
}
