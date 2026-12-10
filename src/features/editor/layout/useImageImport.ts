import { type ChangeEvent, useCallback, useRef } from "react";
import { layoutToolChosen, planEdited } from "@/store/editorSlice";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { toastShown } from "@/store/uiSlice";
import { canvasSize, toPlan } from "../canvas/viewport";
import { checkImage, importUnderlay } from "./underlayImport";

/** One file input for the whole Layout mode: the panel, the HUD and canvas drops all land here. */
export function useImageImport() {
  const dispatch = useAppDispatch();
  const apartmentId = useAppSelector((s) => s.editor.apartmentId);
  const plan = useAppSelector((s) => s.editor.plan);
  const view = useAppSelector((s) => s.editor.view);
  const tool = useAppSelector((s) => s.editor.layoutTool);
  const inputRef = useRef<HTMLInputElement>(null);

  const importFile = useCallback(
    async (file: File) => {
      if (!apartmentId) return;
      const problem = checkImage(file);
      if (problem) {
        dispatch(
          toastShown(
            problem.kind === "tooLarge"
              ? { kind: "error", message: "imageTooLarge" }
              : { kind: "error", message: "imageUnsupported", values: { name: problem.name } },
          ),
        );
        return;
      }
      try {
        const centre = toPlan(view, { x: canvasSize.width / 2, y: canvasSize.height / 2 });
        const underlay = await importUnderlay(apartmentId, file, centre);
        dispatch(planEdited({ plan: { ...plan, underlay } }));
        // In area mode the image is only a reference to look at, so the user stays where they are.
        if (tool !== "area") dispatch(layoutToolChosen("image"));
      } catch {
        dispatch(toastShown({ kind: "error", message: "imageUnreadable", values: { name: file.name } }));
      }
    },
    [apartmentId, plan, view, tool, dispatch],
  );

  return {
    apartmentId,
    inputRef,
    pick: useCallback(() => inputRef.current?.click(), []),
    importFile: (file: File) => void importFile(file),
    onInput: (e: ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      e.target.value = "";
      if (file) void importFile(file);
    },
  };
}
