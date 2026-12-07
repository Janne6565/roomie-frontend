import type { ReactNode } from "react";
import type { Room } from "@/domain/rooms";
import type { Plan } from "@/domain/types";
import type { Selection, Snapping, View } from "@/store/editorSlice";
import type { CanvasHandlers } from "../../canvas/PlanCanvas";

/** What every layout tool gets to work with. */
export interface ToolContext {
  readonly plan: Plan;
  readonly rooms: readonly Room[];
  readonly view: View;
  readonly snapping: Snapping;
  readonly units: "m" | "cm";
  readonly selection: Selection | null;
  readonly thickness: number;
  /** Plan metres equal to the hit radius in screen pixels. */
  readonly tolerance: number;
  readonly edit: (plan: Plan, history?: "push" | "replace") => void;
  readonly select: (selection: Selection | null) => void;
}

export interface ToolBehaviour {
  readonly handlers: CanvasHandlers;
  /** Screen-space drawing on top of the plan. */
  readonly overlay?: (view: View) => ReactNode;
  /** Keyboard while the tool is active; return true when handled. */
  readonly onKey?: (event: KeyboardEvent) => boolean;
  /** Status bar text. */
  readonly info?: string;
}
