import { useAppSelector } from "@/store/hooks";
import { AreaPanel } from "../area/AreaPanel";
import type { UnderlayImage } from "../useUnderlayImage";
import { CornerPanel } from "./CornerPanel";
import { NewWallPanel } from "./NewWallPanel";
import { OpeningPanel } from "./OpeningPanel";
import { PlanPanel } from "./PlanPanel";
import { RoomPanel } from "./RoomPanel";
import { UnderlayPanel } from "./UnderlayPanel";
import { WallPanel } from "./WallPanel";

/** Picks the right-hand panel from the active tool and the selection. */
export function LayoutPanel({ image }: { readonly image: UnderlayImage }) {
  const tool = useAppSelector((s) => s.editor.layoutTool);
  const selection = useAppSelector((s) => s.editor.selection);
  if (tool === "area") return <AreaPanel />;
  if (tool === "image" || tool === "trace") return <UnderlayPanel image={image} />;
  if (tool === "wall" || tool === "room") return <NewWallPanel />;
  if (selection?.kind === "wall") return <WallPanel wallId={selection.id} />;
  if (selection?.kind === "opening") return <OpeningPanel openingId={selection.id} />;
  if (selection?.kind === "corner") return <CornerPanel cornerId={selection.id} />;
  if (selection?.kind === "room") return <RoomPanel at={selection} />;
  return <PlanPanel />;
}
