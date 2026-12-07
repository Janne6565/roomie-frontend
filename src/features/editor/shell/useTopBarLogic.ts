import { useRouterState } from "@tanstack/react-router";
import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import type { IconName } from "@/components/Icon";
import { detectRooms, totalArea } from "@/domain/rooms";
import { relativeTime } from "@/lib/format";
import { firstName, others, roleOf } from "@/local/access";
import type { LocalApartment } from "@/local/db";
import { redone, undone } from "@/store/editorSlice";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { shareOpened } from "@/store/uiSlice";

/** How long "Updated with Anna's changes" stays in the status before it reads "Changed by Anna". */
const PULLED_FRESH_MS = 60_000;

export interface SaveStatus {
  readonly icon: IconName;
  readonly lead: string;
  readonly rest?: string;
  readonly time?: string;
  /** The conflict state stands out on a sunken chip. */
  readonly alert?: boolean;
}

export function useTopBarLogic(apartment: LocalApartment) {
  const { t, i18n } = useTranslation();
  const dispatch = useAppDispatch();
  const plan = useAppSelector((s) => s.editor.plan);
  const previewing = useAppSelector((s) => s.editor.preview !== null);
  const canUndo = useAppSelector((s) => s.editor.past.length > 0) && !previewing;
  const canRedo = useAppSelector((s) => s.editor.future.length > 0) && !previewing;
  const lastSyncedAt = useAppSelector((s) => s.sync.lastSyncedAt);
  const syncing = useAppSelector((s) => s.sync.status === "syncing");
  const online = useAppSelector((s) => s.ui.online);
  const userId = useAppSelector((s) =>
    s.auth.status === "authenticated" ? (s.auth.claims?.sub ?? null) : null,
  );
  const path = useRouterState({ select: (s) => s.location.pathname });
  const mode = path.endsWith("/furnish") ? "furnish" : path.endsWith("/walk") ? "walk" : "layout";
  const area = useMemo(() => totalArea(detectRooms(plan)), [plan]);
  const role = roleOf(apartment);
  const people = others(apartment, userId) ?? [];
  const ago = (at: number) => relativeTime(t, at, Date.now(), i18n.language);

  let status: SaveStatus;
  const changedBy = apartment.changedBy && apartment.changedBy.id !== userId ? apartment.changedBy : null;
  const pulledBy = apartment.pulled?.by;
  if (!apartment.syncEnabled || !userId) {
    status = { icon: "device", lead: t("collab.statusLocal") };
  } else if (!online) {
    status = { icon: "cloudOff", lead: t("collab.statusOffline"), rest: t("collab.statusOfflineRest") };
  } else if (apartment.conflict) {
    status = {
      icon: "warn",
      lead: t("collab.statusPaused"),
      rest: t("collab.statusPausedRest"),
      alert: true,
    };
  } else if (apartment.dirty && (syncing || !lastSyncedAt)) {
    status = { icon: "refresh", lead: t("collab.statusSaving") };
  } else if (pulledBy && apartment.pulled && Date.now() - apartment.pulled.at < PULLED_FRESH_MS) {
    status = {
      icon: "refresh",
      lead: t("collab.statusPulled", { name: firstName(pulledBy.name) }),
      time: ago(apartment.pulled.at),
    };
  } else if (changedBy && !apartment.dirty && apartment.changedAt) {
    status = {
      icon: "cloudCheck",
      lead: t("collab.statusChangedBy", { name: firstName(changedBy.name) }),
      time: ago(apartment.changedAt),
    };
  } else {
    status = {
      icon: "cloudCheck",
      lead: t("collab.statusSynced"),
      rest: t("collab.statusSyncedRest"),
      time: lastSyncedAt ? ago(lastSyncedAt) : undefined,
    };
  }

  return {
    mode,
    area,
    canUndo,
    canRedo,
    undo: () => dispatch(undone()),
    redo: () => dispatch(redone()),
    status,
    viewer: role === "viewer",
    owner: role === "owner",
    /** Everyone else with access; empty means not shared. */
    people,
    peopleCount: (apartment.people ?? []).length,
    openShare: () => dispatch(shareOpened(apartment.id)),
  };
}
