import { useNavigate, useSearch } from "@tanstack/react-router";
import { useLiveQuery } from "dexie-react-hooks";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { requestSync } from "@/features/sync/requestSync";
import { sharedWithMe } from "@/local/access";
import { deleteApartment, duplicateApartment, setSyncEnabled } from "@/local/apartments";
import { db, type LocalApartment } from "@/local/db";
import { forgetShared } from "@/local/sharing";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { leaveOpened, shareOpened, toastShown } from "@/store/uiSlice";
import { copyName, filterApartments, type StartFrom, type StorageFilter } from "./lib";

export function useApartmentsLogic() {
  const dispatch = useAppDispatch();
  const { t } = useTranslation();
  const navigate = useNavigate();
  const search = useSearch({ from: "/apartments/" });
  const userId = useAppSelector((s) => s.auth.claims?.sub ?? null);
  const syncStatus = useAppSelector((s) => s.sync.status);
  const syncing = syncStatus === "syncing";
  const everSynced = useAppSelector((s) => s.sync.lastSyncedAt !== null);
  const [filter, setFilter] = useState<StorageFilter>("all");
  const [query, setQuery] = useState("");
  const [newOpen, setNewOpen] = useState(false);
  const [newStart, setNewStart] = useState<StartFrom>("blank");

  const all = useLiveQuery(() => db.apartments.toArray(), []);
  const live = useMemo(() => (all ?? []).filter((a) => !a.deleted && !a.lostAccess), [all]);
  const visible = useMemo(() => filterApartments(live, filter, query), [live, filter, query]);
  const counts = useMemo(
    () => ({
      total: live.length,
      local: live.filter((a) => !a.syncEnabled).length,
      synced: live.filter((a) => a.syncEnabled).length,
      shared: live.filter(sharedWithMe).length,
    }),
    [live],
  );

  // The OAuth callback lands here with ?signedIn=1; say so once, then drop the flag.
  useEffect(() => {
    if (search.signedIn) {
      dispatch(toastShown({ kind: "success", message: "signedIn" }));
      void navigate({ to: "/apartments", search: {}, replace: true });
    }
    if (search.new) {
      setNewOpen(true);
      void navigate({ to: "/apartments", search: {}, replace: true });
    }
  }, [search.signedIn, search.new, dispatch, navigate]);

  // Access ended while the apartment was not open: nothing to decide, it just goes.
  const lost = useMemo(() => (all ?? []).filter((a) => a.lostAccess).map((a) => a.id), [all]);
  useEffect(() => {
    for (const id of lost) void forgetShared(id);
  }, [lost]);

  let sharedState: "signedOut" | "loading" | "error" | "empty" | "ready" = "ready";
  if (filter === "shared" && visible.length === 0) {
    if (userId === null) sharedState = "signedOut";
    else if (!everSynced && syncStatus !== "failed") sharedState = "loading";
    else if (syncStatus === "failed") sharedState = "error";
    else sharedState = "empty";
  }

  const openNew = useCallback((start: StartFrom) => {
    setNewStart(start);
    setNewOpen(true);
  }, []);

  const remove = useCallback(
    async (apartment: LocalApartment) => {
      await deleteApartment(apartment);
      dispatch(toastShown({ kind: "info", message: "deleted", values: { name: apartment.name } }));
    },
    [dispatch],
  );

  // Synced originals give a synced copy in the signed-in account, also when someone shared it.
  const duplicate = useCallback(
    async (apartment: LocalApartment) => {
      const name = copyName(
        apartment.name,
        live.map((a) => a.name),
        (n) => t("apartments.copySuffix", { count: n }),
      );
      const syncEnabled = apartment.syncEnabled && userId !== null;
      await duplicateApartment(apartment, { name, syncEnabled, ownerId: syncEnabled ? userId : null });
      if (syncEnabled) requestSync();
      dispatch(toastShown({ kind: "success", message: "duplicated", values: { name } }));
    },
    [live, userId, dispatch, t],
  );

  const toggleSync = useCallback(
    async (apartment: LocalApartment) => {
      if (!userId) {
        void navigate({ to: "/welcome" });
        return;
      }
      await setSyncEnabled(apartment.id, !apartment.syncEnabled, userId);
    },
    [userId, navigate],
  );

  return {
    loaded: all !== undefined,
    visible,
    counts,
    filter,
    setFilter,
    query,
    setQuery,
    newOpen,
    setNewOpen,
    newStart,
    openNew,
    remove,
    duplicate,
    toggleSync,
    signedIn: userId !== null,
    userId,
    syncing,
    sharedState,
    share: (apartment: LocalApartment) => dispatch(shareOpened(apartment.id)),
    leave: (apartment: LocalApartment) => dispatch(leaveOpened(apartment.id)),
    retrySync: requestSync,
  };
}
