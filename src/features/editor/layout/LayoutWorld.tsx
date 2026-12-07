import { memo, useMemo } from "react";
import { pointInPolygon } from "@/domain/geometry";
import type { Room } from "@/domain/rooms";
import type { Plan } from "@/domain/types";
import type { Selection } from "@/store/editorSlice";
import { Floors } from "../canvas/layers/Floors";
import { openingFrames, wallShapes } from "../canvas/layers/geometryPaths";
import { Items } from "../canvas/layers/Items";
import { OVER_IMAGE, Underlay } from "../canvas/layers/Underlay";
import { Walls } from "../canvas/layers/Walls";

interface LayoutWorldProps {
  readonly plan: Plan;
  readonly rooms: readonly Room[];
  readonly imageUrl: string | null;
  readonly selection: Selection | null;
}

/** Everything in plan metres: image, floors, faint furniture, walls; see-through while the image shows. */
export const LayoutWorld = memo(function LayoutWorld({ plan, rooms, imageUrl, selection }: LayoutWorldProps) {
  const walls = useMemo(() => wallShapes(plan), [plan]);
  const openings = useMemo(() => openingFrames(plan), [plan]);
  const overImage = Boolean(imageUrl && plan.underlay?.visible);
  const selectedRoom =
    selection?.kind === "room" ? rooms.find((r) => pointInPolygon(selection, r.polygon)) : undefined;
  return (
    <>
      {plan.underlay && <Underlay underlay={plan.underlay} url={imageUrl} />}
      <Floors
        rooms={rooms}
        finishes={false}
        selectedKey={selectedRoom?.key ?? null}
        opacity={overImage ? OVER_IMAGE.floors : 1}
      />
      <Items items={plan.items} dim />
      <Walls walls={walls} openings={openings} opacity={overImage ? OVER_IMAGE.walls : 1} />
    </>
  );
});
