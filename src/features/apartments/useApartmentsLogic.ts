import { useNavigate, useSearch } from "@tanstack/react-router";
import { useLiveQuery } from "dexie-react-hooks";
import { useCallback, useEffect, useMemo, useState } from "react";
import { deleteApartment, setSyncEnabled } from "@/local/apartments";
import { db, type LocalApartment } from "@/local/db";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { toastShown } from "@/store/uiSlice";
import { filterApartments, type StartFrom, type StorageFilter } from "./lib";

export function useApartmentsLogic() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const search = useSearch({ from: "/apartments/" });
  const userId = useAppSelector((s) => s.auth.claims?.sub ?? null);
  const syncing = useAppSelector((s) => s.sync.status === "syncing");
  const [filter, setFilter] = useState<StorageFilter>("all");
  const [query, setQuery] = useState("");
  const [newOpen, setNewOpen] = useState(false);
  const [newStart, setNewStart] = useState<StartFrom>("blank");

  const all = useLiveQuery(() => db.apartments.toArray(), []);
  const live = useMemo(() => (all ?? []).filter((a) => !a.deleted), [all]);
  const visible = useMemo(() => filterApartments(live, filter, query), [live, filter, query]);
  const counts = useMemo(
    () => ({
      total: live.length,
      local: live.filter((a) => !a.syncEnabled).length,
      synced: live.filter((a) => a.syncEnabled).length,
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
    toggleSync,
    signedIn: userId !== null,
    syncing,
  };
}
