import { useAppSelector } from "@/store/hooks";
import type { useWallTool } from "../tools/useWallTool";
import type { UnderlayImage } from "../useUnderlayImage";
import { DrawHints } from "./DrawHints";
import { EmptyCanvas } from "./EmptyCanvas";
import { ImportCard } from "./ImportCard";
import { TraceSteps } from "./TraceSteps";
import { WallToolbar } from "./WallToolbar";

/** Everything that floats over the Layout canvas, by tool. */
export function CanvasHud({
  wall,
  image,
}: {
  readonly wall: ReturnType<typeof useWallTool>;
  readonly image: UnderlayImage;
}) {
  const tool = useAppSelector((s) => s.editor.layoutTool);
  const selection = useAppSelector((s) => s.editor.selection);
  const plan = useAppSelector((s) => s.editor.plan);
  const empty = plan.walls.length === 0 && !wall.draft;
  return (
    <>
      {tool === "select" && selection?.kind === "wall" && <WallToolbar wallId={selection.id} />}
      {tool === "wall" && <DrawHints wall={wall} />}
      {(tool === "image" || tool === "trace") && !plan.underlay && <ImportCard />}
      {(tool === "image" || tool === "trace") && plan.underlay && <TraceSteps image={image} />}
      {empty && !plan.underlay && tool !== "image" && tool !== "trace" && tool !== "wall" && <EmptyCanvas />}
    </>
  );
}
