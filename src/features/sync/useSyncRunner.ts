import { useLiveQuery } from "dexie-react-hooks";
import { useCallback, useEffect, useRef } from "react";
import { db } from "@/local/db";
import { syncOnce } from "@/local/sync";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { syncFailed, syncFinished, syncStarted } from "@/store/syncSlice";
import { onlineChanged, toastShown } from "@/store/uiSlice";
import { onSyncRequested } from "./requestSync";

const INTERVAL_MS = 30_000;
/** With other people on an apartment, pull more often so their saves show up within seconds. */
const SHARED_INTERVAL_MS = 8_000;
const DEBOUNCE_MS = 1_500;

export function useSyncRunner(): void {
  const dispatch = useAppDispatch();
  const userId = useAppSelector((s) =>
    s.auth.status === "authenticated" ? (s.auth.claims?.sub ?? null) : null,
  );
  const online = useAppSelector((s) => s.ui.online);
  const running = useRef(false);
  const again = useRef(false);
  const failedBefore = useRef(false);

  // A cheap fingerprint of unsynced work; changes whenever an edit lands in IndexedDB.
  const pending = useLiveQuery(
    async () =>
      (await db.apartments.filter((a) => a.syncEnabled && a.dirty).toArray())
        .map((a) => `${a.id}:${a.updatedAt}`)
        .join(","),
    [],
    "",
  );

  const shared = useLiveQuery(
    async () => (await db.apartments.filter((a) => (a.people?.length ?? 0) > 1).count()) > 0,
    [],
    false,
  );

  const run = useCallback(async () => {
    if (!userId || !online) return;
    if (running.current) {
      again.current = true;
      return;
    }
    running.current = true;
    dispatch(syncStarted());
    try {
      do {
        again.current = false;
        const report = await syncOnce(userId);
        if (report.conflicts > 0) dispatch(toastShown({ kind: "info", message: "conflictGeneric" }));
      } while (again.current);
      dispatch(syncFinished(Date.now()));
      failedBefore.current = false;
    } catch {
      dispatch(syncFailed());
      if (!failedBefore.current) dispatch(toastShown({ kind: "error", message: "syncFailed" }));
      failedBefore.current = true;
    } finally {
      running.current = false;
    }
  }, [dispatch, userId, online]);

  useEffect(() => {
    const id = globalThis.setInterval(() => void run(), shared ? SHARED_INTERVAL_MS : INTERVAL_MS);
    void run();
    const off = onSyncRequested(() => void run());
    return () => {
      globalThis.clearInterval(id);
      off();
    };
  }, [run, shared]);

  useEffect(() => {
    if (!pending) return;
    const id = globalThis.setTimeout(() => void run(), DEBOUNCE_MS);
    return () => globalThis.clearTimeout(id);
  }, [pending, run]);

  useEffect(() => {
    const up = () => {
      dispatch(onlineChanged(true));
    };
    const down = () => {
      dispatch(onlineChanged(false));
      dispatch(toastShown({ kind: "offline", message: "offline" }));
    };
    globalThis.addEventListener("online", up);
    globalThis.addEventListener("offline", down);
    return () => {
      globalThis.removeEventListener("online", up);
      globalThis.removeEventListener("offline", down);
    };
  }, [dispatch]);
}
