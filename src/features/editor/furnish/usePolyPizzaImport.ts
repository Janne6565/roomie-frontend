import { useCallback, useMemo, useRef, useState } from "react";
import type { PolyPizzaModelDto } from "@/api/generated/model";
import { placingArmed } from "@/store/editorSlice";
import { useAppDispatch } from "@/store/hooks";
import { toastShown } from "@/store/uiSlice";
import { importPolyModel, polyReady } from "./polyPizza";

export interface PolyPizzaImport {
  /** The model being downloaded, with progress. */
  readonly active: {
    readonly id: string;
    readonly loaded: number;
    readonly total: number | null;
  } | null;
  readonly start: (model: PolyPizzaModelDto) => void;
  readonly cancel: () => void;
}

/** Click a Poly Pizza model: download and measure it, then arm it for placing. */
export function usePolyPizzaImport(): PolyPizzaImport {
  const dispatch = useAppDispatch();
  const [active, setActive] = useState<PolyPizzaImport["active"]>(null);
  const abort = useRef<AbortController | null>(null);

  const cancel = useCallback(() => {
    abort.current?.abort();
    abort.current = null;
    setActive(null);
  }, []);

  const start = useCallback(
    (model: PolyPizzaModelDto) => {
      if (polyReady(model.id)) {
        dispatch(placingArmed({ source: "polypizza", id: model.id }));
        return;
      }
      abort.current?.abort();
      const controller = new AbortController();
      abort.current = controller;
      setActive({ id: model.id, loaded: 0, total: null });
      void (async () => {
        try {
          await importPolyModel(model, controller.signal, (loaded, total) =>
            setActive({ id: model.id, loaded, total }),
          );
          dispatch(placingArmed({ source: "polypizza", id: model.id }));
        } catch {
          if (controller.signal.aborted) return;
          // Unlike IKEA there is nothing to fall back on: no measurements without the model.
          dispatch(toastShown({ kind: "info", message: "polyFailed", values: { name: model.title } }));
        } finally {
          if (abort.current === controller) {
            abort.current = null;
            setActive(null);
          }
        }
      })();
    },
    [dispatch],
  );

  return useMemo(() => ({ active, start, cancel }), [active, start, cancel]);
}
