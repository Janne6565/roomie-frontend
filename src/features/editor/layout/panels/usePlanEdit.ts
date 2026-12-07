import type { Plan } from "@/domain/types";
import { planEdited, type Selection, selected } from "@/store/editorSlice";
import { useAppDispatch, useAppSelector } from "@/store/hooks";

/** The plan plus one-line edit and select helpers for panels. */
export function usePlanEdit() {
  const dispatch = useAppDispatch();
  const plan = useAppSelector((s) => s.editor.plan);
  const units = useAppSelector((s) => s.editor.units);
  return {
    plan,
    units,
    edit: (next: Plan) => dispatch(planEdited({ plan: next })),
    select: (next: Selection | null) => dispatch(selected(next)),
  };
}

/** Panel fields show metres or centimetres; the plan always stores metres. */
export function unitField(units: "m" | "cm") {
  return units === "cm"
    ? { unit: "cm", decimals: 0, show: (m: number) => m * 100, read: (v: number) => v / 100 }
    : { unit: "m", decimals: 2, show: (m: number) => m, read: (v: number) => v };
}
