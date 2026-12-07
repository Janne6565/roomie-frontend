import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import { EMPTY_PLAN, type ItemSource, type Plan } from "@/domain/types";

export type LayoutTool =
  | "select"
  | "wall"
  | "room"
  | "door"
  | "window"
  | "opening"
  | "measure"
  | "image"
  | "trace"
  | "area";
export type FurnishTool = "select" | "place" | "rotate" | "floor" | "rug" | "measure";

export type Selection =
  | { readonly kind: "wall"; readonly id: string }
  | { readonly kind: "corner"; readonly id: string }
  | { readonly kind: "opening"; readonly id: string }
  | { readonly kind: "item"; readonly id: string }
  | { readonly kind: "room"; readonly x: number; readonly y: number }
  | { readonly kind: "underlay" };

export interface View {
  /** Screen pixels per metre. */
  readonly zoom: number;
  /** Plan coordinate shown at the canvas's top-left corner. */
  readonly x: number;
  readonly y: number;
}

export interface Snapping {
  readonly grid: boolean;
  readonly angle: boolean;
  readonly ends: boolean;
  readonly faces: boolean;
}

export interface EditorState {
  readonly apartmentId: string | null;
  readonly plan: Plan;
  readonly past: readonly Plan[];
  readonly future: readonly Plan[];
  readonly selection: Selection | null;
  readonly layoutTool: LayoutTool;
  readonly furnishTool: FurnishTool;
  readonly view: View;
  readonly snapping: Snapping;
  readonly units: "m" | "cm";
  readonly newWallThickness: number;
  /** Plan coordinate under the pointer, for the status bar. */
  readonly pointer: { readonly x: number; readonly y: number } | null;
  /** Generic catalogue id, IKEA item number or Poly Pizza model id armed for placing. */
  readonly placing: { readonly source: ItemSource; readonly id: string } | null;
  readonly savedAt: number | null;
  /** Area mode: the total floor area the user typed, m². */
  readonly areaTarget: number | null;
  /** A viewer of a shared apartment: every plan edit is ignored. */
  readonly readOnly: boolean;
  /** Showing someone else's version during a conflict; `mine` is the plan put aside. */
  readonly preview: { readonly mine: Plan } | null;
}

const HISTORY_LIMIT = 100;

/** The tools a viewer keeps: looking and measuring change nothing. */
export const READ_TOOLS: ReadonlySet<string> = new Set(["select", "measure"]);

const initialState: EditorState = {
  apartmentId: null,
  plan: EMPTY_PLAN,
  past: [],
  future: [],
  selection: null,
  layoutTool: "select",
  furnishTool: "select",
  view: { zoom: 60, x: -1, y: -1 },
  snapping: { grid: true, angle: true, ends: true, faces: true },
  units: "m",
  newWallThickness: 0.12,
  pointer: null,
  placing: null,
  savedAt: null,
  areaTarget: null,
  readOnly: false,
  preview: null,
};

const editorSlice = createSlice({
  name: "editor",
  initialState,
  reducers: {
    apartmentOpened(
      _state,
      action: PayloadAction<{ id: string; plan: Plan; view?: View; readOnly?: boolean }>,
    ): EditorState {
      const readOnly = action.payload.readOnly ?? false;
      return {
        ...initialState,
        apartmentId: action.payload.id,
        plan: action.payload.plan,
        view: action.payload.view ?? initialState.view,
        readOnly,
      };
    },
    accessChanged(state, action: PayloadAction<{ readOnly: boolean }>) {
      state.readOnly = action.payload.readOnly;
      if (!state.readOnly) return;
      state.placing = null;
      if (!READ_TOOLS.has(state.layoutTool)) state.layoutTool = "select";
      if (!READ_TOOLS.has(state.furnishTool)) state.furnishTool = "select";
    },
    /** A newer version arrived from the server; history belonged to the old one. */
    planReplaced(state, action: PayloadAction<Plan>) {
      state.plan = action.payload as typeof state.plan;
      state.past = [];
      state.future = [];
      state.selection = null;
      state.preview = null;
    },
    previewStarted(state, action: PayloadAction<Plan>) {
      if (!state.preview) state.preview = { mine: state.plan } as unknown as typeof state.preview;
      state.plan = action.payload as typeof state.plan;
      state.selection = null;
      state.placing = null;
    },
    previewEnded(state) {
      if (!state.preview) return;
      state.plan = state.preview.mine as typeof state.plan;
      state.preview = null;
      state.selection = null;
    },
    /**
     * `push` records the previous plan for undo; `replace` does not, for the frames of a drag after
     * its first. A whole drag is therefore one undo step.
     */
    planEdited(state, action: PayloadAction<{ plan: Plan; history?: "push" | "replace" }>) {
      if (action.payload.plan === state.plan || state.readOnly || state.preview) return;
      if ((action.payload.history ?? "push") === "push") {
        state.past = [...state.past.slice(-HISTORY_LIMIT + 1), state.plan] as typeof state.past;
        state.future = [];
      }
      state.plan = action.payload.plan as typeof state.plan;
    },
    undone(state) {
      if (state.readOnly || state.preview) return;
      const previous = state.past[state.past.length - 1];
      if (!previous) return;
      state.future = [state.plan, ...state.future] as typeof state.future;
      state.past = state.past.slice(0, -1) as typeof state.past;
      state.plan = previous as typeof state.plan;
      state.selection = null;
    },
    redone(state) {
      if (state.readOnly || state.preview) return;
      const next = state.future[0];
      if (!next) return;
      state.past = [...state.past, state.plan] as typeof state.past;
      state.future = state.future.slice(1) as typeof state.future;
      state.plan = next as typeof state.plan;
      state.selection = null;
    },
    selected(state, action: PayloadAction<Selection | null>) {
      state.selection = action.payload;
    },
    layoutToolChosen(state, action: PayloadAction<LayoutTool>) {
      if (state.readOnly && !READ_TOOLS.has(action.payload)) return;
      state.layoutTool = action.payload;
      state.selection =
        action.payload === "image" || action.payload === "trace" ? { kind: "underlay" } : null;
    },
    furnishToolChosen(state, action: PayloadAction<FurnishTool>) {
      if (state.readOnly && !READ_TOOLS.has(action.payload)) return;
      state.furnishTool = action.payload;
      if (action.payload !== "place") state.placing = null;
    },
    placingArmed(state, action: PayloadAction<EditorState["placing"]>) {
      if (state.readOnly && action.payload) return;
      state.placing = action.payload;
      state.furnishTool = action.payload ? "place" : "select";
    },
    viewChanged(state, action: PayloadAction<View>) {
      state.view = action.payload;
    },
    snappingChanged(state, action: PayloadAction<Partial<Snapping>>) {
      state.snapping = { ...state.snapping, ...action.payload };
    },
    unitsChanged(state, action: PayloadAction<"m" | "cm">) {
      state.units = action.payload;
    },
    newWallThicknessChanged(state, action: PayloadAction<number>) {
      state.newWallThickness = action.payload;
    },
    pointerMoved(state, action: PayloadAction<EditorState["pointer"]>) {
      state.pointer = action.payload;
    },
    areaTargetChanged(state, action: PayloadAction<number | null>) {
      state.areaTarget = action.payload;
    },
    saved(state, action: PayloadAction<number>) {
      state.savedAt = action.payload;
    },
  },
});

export const {
  apartmentOpened,
  planEdited,
  accessChanged,
  planReplaced,
  previewStarted,
  previewEnded,
  undone,
  redone,
  selected,
  layoutToolChosen,
  furnishToolChosen,
  placingArmed,
  viewChanged,
  snappingChanged,
  unitsChanged,
  newWallThicknessChanged,
  pointerMoved,
  saved,
  areaTargetChanged,
} = editorSlice.actions;
export const editorReducer = editorSlice.reducer;
