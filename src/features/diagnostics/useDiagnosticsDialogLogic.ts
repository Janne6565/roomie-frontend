import { useCallback, useEffect, useState } from "react";
import { startDiagnostics } from "@/diagnostics/faro";
import {
  type DiagnosticsLevel,
  readDiagnosticsDecision,
  writeDiagnosticsLevel,
} from "@/local/diagnosticsConsent";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { diagnosticsOpened } from "@/store/uiSlice";

/**
 * The same choice as the slip, any time later, from the account menu.
 *
 * A change takes effect on the next item rather than the next reload in the safe direction:
 * turning collection down pauses the running instance at once (see `diagnostics/faro.ts`).
 * No Undo window here: the reader came looking for the control, and the row they just left
 * is the undo.
 */
export function useDiagnosticsDialogLogic() {
  const dispatch = useAppDispatch();
  const open = useAppSelector((s) => s.ui.diagnosticsOpen);
  const [decision, setDecision] = useState(() => readDiagnosticsDecision());
  const [detailOpen, setDetailOpen] = useState(false);

  // The slip may have written an answer since this mounted; show what is stored now.
  useEffect(() => {
    if (open) setDecision(readDiagnosticsDecision());
    else setDetailOpen(false);
  }, [open]);

  const choose = useCallback((level: DiagnosticsLevel) => {
    const at = Date.now();
    // Written first: `beforeSend` reads this on every item, so the new level is enforced on
    // data in flight the moment it lands.
    writeDiagnosticsLevel(level, at);
    setDecision({ level, at });
    startDiagnostics(level);
  }, []);

  return {
    open,
    setOpen: (next: boolean) => dispatch(diagnosticsOpened(next)),
    level: decision?.level ?? null,
    decidedAt: decision?.at ?? null,
    detailOpen,
    choose,
    toggleDetail: useCallback(() => setDetailOpen((value) => !value), []),
  };
}
