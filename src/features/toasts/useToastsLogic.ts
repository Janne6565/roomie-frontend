import { useEffect } from "react";
import { undone } from "@/store/editorSlice";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { type Toast, toastDismissed } from "@/store/uiSlice";
import { toastActions } from "./toastActions";

const LIFETIME_MS = 5_000;

export function useToastsLogic() {
  const dispatch = useAppDispatch();
  const toasts = useAppSelector((s) => s.ui.toasts);

  useEffect(() => {
    const timers = toasts.map((toast) =>
      globalThis.setTimeout(() => dispatch(toastDismissed(toast.id)), LIFETIME_MS),
    );
    return () => {
      for (const timer of timers) globalThis.clearTimeout(timer);
    };
  }, [toasts, dispatch]);

  const act = (toast: Toast) => {
    if (toast.action === "undo") dispatch(undone());
    else if (toast.action === "retry") toastActions.retry?.();
    dispatch(toastDismissed(toast.id));
  };

  return { toasts, dismiss: (id: number) => dispatch(toastDismissed(id)), act };
}
