import { useLiveQuery } from "dexie-react-hooks";
import { db } from "@/local/db";
import { snappingChanged, unitsChanged, viewChanged } from "@/store/editorSlice";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { BASE_ZOOM, fitView, zoomAround } from "../canvas/viewport";

export function useStatusBarLogic() {
  const dispatch = useAppDispatch();
  const view = useAppSelector((s) => s.editor.view);
  const plan = useAppSelector((s) => s.editor.plan);
  const snapping = useAppSelector((s) => s.editor.snapping);
  const units = useAppSelector((s) => s.editor.units);
  const pointer = useAppSelector((s) => s.editor.pointer);
  const apartmentId = useAppSelector((s) => s.editor.apartmentId);
  const signedIn = useAppSelector((s) => s.auth.status === "authenticated");
  const syncEnabled = useLiveQuery(
    async () => (apartmentId ? (await db.apartments.get(apartmentId))?.syncEnabled : false),
    [apartmentId],
  );

  return {
    zoomPercent: Math.round((view.zoom / BASE_ZOOM) * 100),
    zoomIn: () => dispatch(viewChanged(zoomAround(view, 1.25))),
    zoomOut: () => dispatch(viewChanged(zoomAround(view, 0.8))),
    fit: () => dispatch(viewChanged(fitView(plan))),
    snapping,
    toggleGrid: () => dispatch(snappingChanged({ grid: !snapping.grid })),
    toggleSnap: () => {
      const on = !(snapping.angle || snapping.ends);
      dispatch(snappingChanged({ angle: on, ends: on, faces: on }));
    },
    units,
    setUnits: (u: "m" | "cm") => dispatch(unitsChanged(u)),
    pointer,
    synced: signedIn && syncEnabled === true,
  };
}
