import { useRouterState } from "@tanstack/react-router";
import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import type { IconName } from "@/components/Icon";
import { detectRooms, totalArea } from "@/domain/rooms";
import { relativeTime } from "@/lib/format";
import type { LocalApartment } from "@/local/db";
import { redone, undone } from "@/store/editorSlice";
import { useAppDispatch, useAppSelector } from "@/store/hooks";

export function useTopBarLogic(apartment: LocalApartment) {
  const { t, i18n } = useTranslation();
  const dispatch = useAppDispatch();
  const plan = useAppSelector((s) => s.editor.plan);
  const canUndo = useAppSelector((s) => s.editor.past.length > 0);
  const canRedo = useAppSelector((s) => s.editor.future.length > 0);
  const lastSyncedAt = useAppSelector((s) => s.sync.lastSyncedAt);
  const signedIn = useAppSelector((s) => s.auth.status === "authenticated");
  const path = useRouterState({ select: (s) => s.location.pathname });
  const mode = path.endsWith("/furnish") ? "furnish" : path.endsWith("/walk") ? "walk" : "layout";
  const area = useMemo(() => totalArea(detectRooms(plan)), [plan]);

  let status: string;
  let statusIcon: IconName;
  if (!apartment.syncEnabled || !signedIn) {
    status = t("sync.savedLocal");
    statusIcon = "device";
  } else if (apartment.dirty || !lastSyncedAt) {
    status = t("sync.savedPending");
    statusIcon = "cloud";
  } else {
    status = t("sync.savedSynced", { when: relativeTime(t, lastSyncedAt, Date.now(), i18n.language) });
    statusIcon = "cloudCheck";
  }

  return {
    mode,
    area,
    canUndo,
    canRedo,
    undo: () => dispatch(undone()),
    redo: () => dispatch(redone()),
    status,
    statusIcon,
  };
}
