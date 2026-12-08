import { useEffect } from "react";
import { setDiagnosticsUser } from "@/diagnostics/faro";
import { useAppSelector } from "@/store/hooks";

/**
 * Keeps the account diagnostics may attach in step with sign-in and sign-out. Harmless at
 * every level: `setDiagnosticsUser` only reaches Faro when the running instance is FULL.
 */
export function DiagnosticsUserSync() {
  const userId = useAppSelector((s) => s.auth.claims?.sub ?? null);
  useEffect(() => setDiagnosticsUser(userId), [userId]);
  return null;
}
