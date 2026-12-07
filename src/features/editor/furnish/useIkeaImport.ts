import { useCallback, useMemo, useRef, useState } from "react";
import { getIkeaModel } from "@/api/generated/ikea-catalogue/ikea-catalogue";
import type { IkeaProductDto } from "@/api/generated/model";
import { placingArmed } from "@/store/editorSlice";
import { useAppDispatch } from "@/store/hooks";
import { toastShown } from "@/store/uiSlice";
import { ikeaReady, prefetchModel, rememberIkea, rememberIkeaWithoutModel } from "./ikea";

export interface IkeaImport {
  /** The product being imported, with download progress. */
  readonly active: {
    readonly itemNo: string;
    readonly name: string;
    readonly loaded: number;
    readonly total: number | null;
  } | null;
  readonly start: (product: IkeaProductDto) => void;
  readonly cancel: () => void;
}

/** Click an IKEA product: fetch its measurements and model, then arm it for placing. */
export function useIkeaImport(): IkeaImport {
  const dispatch = useAppDispatch();
  const [active, setActive] = useState<IkeaImport["active"]>(null);
  const abort = useRef<AbortController | null>(null);

  const cancel = useCallback(() => {
    abort.current?.abort();
    abort.current = null;
    setActive(null);
  }, []);

  const start = useCallback(
    (product: IkeaProductDto) => {
      if (ikeaReady(product.itemNo)) {
        dispatch(placingArmed({ source: "ikea", id: product.itemNo }));
        return;
      }
      abort.current?.abort();
      const controller = new AbortController();
      abort.current = controller;
      setActive({ itemNo: product.itemNo, name: product.name, loaded: 0, total: null });
      void (async () => {
        try {
          const model = await getIkeaModel(product.itemNo, { signal: controller.signal });
          await prefetchModel(model.modelPath, controller.signal, (loaded, total) =>
            setActive({ itemNo: product.itemNo, name: product.name, loaded, total }),
          );
          rememberIkea(product, model);
          dispatch(placingArmed({ source: "ikea", id: product.itemNo }));
        } catch {
          if (controller.signal.aborted) return;
          // No model (IKEA has none, or refused us): still place it, as a box of its listed size.
          rememberIkeaWithoutModel(product);
          dispatch(placingArmed({ source: "ikea", id: product.itemNo }));
          dispatch(toastShown({ kind: "info", message: "modelMissing", values: { name: product.name } }));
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
