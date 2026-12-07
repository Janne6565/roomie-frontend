import { createContext, type ReactNode, useContext, useMemo, useState } from "react";
import type { Point } from "@/domain/types";

/** Layout state that the canvas, its floating HUD and the side panel share, but nobody saves. */
export interface LayoutUi {
  /** Two points picked on the image to set its scale. */
  readonly scale: { readonly picking: boolean; readonly a: Point | null; readonly b: Point | null };
  readonly setScale: (scale: LayoutUi["scale"]) => void;
  readonly trace: {
    readonly sensitivity: number;
    readonly closeCorners: boolean;
    readonly thicknessFromImage: boolean;
    readonly traced: number;
  };
  readonly setTrace: (trace: LayoutUi["trace"]) => void;
  /** The canvas-wide file picker, so the panel and the HUD can both open it. */
  readonly pickImage: () => void;
}

const Context = createContext<LayoutUi | null>(null);

export function LayoutUiProvider({
  pickImage,
  children,
}: {
  readonly pickImage: () => void;
  readonly children: ReactNode;
}) {
  const [scale, setScale] = useState<LayoutUi["scale"]>({ picking: false, a: null, b: null });
  const [trace, setTrace] = useState<LayoutUi["trace"]>({
    sensitivity: 0.5,
    closeCorners: true,
    thicknessFromImage: true,
    traced: 0,
  });
  const value = useMemo(() => ({ scale, setScale, trace, setTrace, pickImage }), [scale, trace, pickImage]);
  return <Context.Provider value={value}>{children}</Context.Provider>;
}

export function useLayoutUi(): LayoutUi {
  const value = useContext(Context);
  if (!value) throw new Error("useLayoutUi outside LayoutUiProvider");
  return value;
}
