import { useMutation } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { requestSync } from "@/features/sync/requestSync";
import { toastActions } from "@/features/toasts/toastActions";
import type { LocalApartment } from "@/local/db";
import { fetchTheirs, keepMine, keepPrivateCopy, useTheirs as takeTheirs } from "@/local/sharing";
import { previewEnded, previewStarted } from "@/store/editorSlice";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { toastShown } from "@/store/uiSlice";

export type ConflictStep = "choose" | "preview" | "keeping" | "failed" | "hidden";

/** The someone-saved-first card: keep mine, take theirs, look at theirs first, or keep both. */
export function useConflictLogic(apartment: LocalApartment) {
  const { t } = useTranslation();
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const userId = useAppSelector((s) => s.auth.claims?.sub ?? "");
  const previewing = useAppSelector((s) => s.editor.preview !== null);
  const mine = useAppSelector((s) => s.editor.preview?.mine ?? s.editor.plan);
  const syncStatus = useAppSelector((s) => s.sync.status);
  const [hidden, setHidden] = useState(false);
  const [kept, setKept] = useState(false);
  const conflict = apartment.conflict ?? null;

  const keep = useMutation({
    mutationFn: () => keepMine(apartment.id),
    onSuccess: () => {
      setKept(true);
      setHidden(false);
      requestSync();
    },
  });
  const preview = useMutation({
    mutationFn: () => fetchTheirs(apartment.id),
    onSuccess: (plan) => dispatch(previewStarted(plan)),
    onError: () => dispatch(toastShown({ kind: "error", message: "shareFailed" })),
  });
  const theirs = useMutation({
    mutationFn: async (copy: boolean) => {
      if (copy) {
        const name = t("share.copyName", { name: apartment.name });
        const id = await keepPrivateCopy(apartment, name, mine as LocalApartment["plan"]);
        toastActions.open = () =>
          void navigate({ to: "/apartments/$apartmentId/layout", params: { apartmentId: id } });
        dispatch(toastShown({ kind: "success", message: "savedCopy", values: { name }, action: "open" }));
      }
      // Back to the saved plan first, so the editor reloads theirs as an ordinary pull.
      dispatch(previewEnded());
      await takeTheirs(apartment.id, userId);
    },
    onError: () => dispatch(toastShown({ kind: "error", message: "shareFailed" })),
  });

  let step: ConflictStep = "hidden";
  if (conflict) step = previewing ? "preview" : hidden ? "hidden" : "choose";
  else if (kept && apartment.dirty && syncStatus === "failed") step = "failed";
  else if (kept && (apartment.dirty || syncStatus === "syncing")) step = "keeping";

  return {
    step,
    by: conflict?.by ?? apartment.changedBy ?? null,
    at: conflict?.at ?? null,
    hide: () => setHidden(true),
    keepMine: () => {
      dispatch(previewEnded());
      keep.mutate();
    },
    retry: requestSync,
    decideLater: () => setKept(false),
    previewTheirs: () => preview.mutate(),
    previewLoading: preview.isPending,
    backToMine: () => dispatch(previewEnded()),
    useTheirs: () => theirs.mutate(false),
    useTheirsKeepCopy: () => theirs.mutate(true),
    theirsBusy: theirs.isPending,
  };
}
