import { useMutation } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import { firstName } from "@/local/access";
import type { LocalApartment } from "@/local/db";
import { forgetShared, keepPrivateCopy } from "@/local/sharing";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { toastShown } from "@/store/uiSlice";

export function useLostAccessLogic(apartment: LocalApartment) {
  const { t } = useTranslation();
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  // The editor may hold edits newer than the stored copy; keep those.
  const plan = useAppSelector((s) => s.editor.preview?.mine ?? s.editor.plan);
  const lost = apartment.lostAccess ?? null;
  const copyName = t("share.copyName", { name: apartment.name });

  const keep = useMutation({
    mutationFn: async () => {
      const id = await keepPrivateCopy(apartment, copyName, plan);
      await forgetShared(apartment.id);
      return id;
    },
    onSuccess: (id) => {
      dispatch(toastShown({ kind: "success", message: "savedCopy", values: { name: copyName } }));
      void navigate({ to: "/apartments/$apartmentId/layout", params: { apartmentId: id }, replace: true });
    },
  });
  const close = useMutation({
    mutationFn: () => forgetShared(apartment.id),
    onSuccess: () => void navigate({ to: "/apartments", replace: true }),
  });

  return {
    lost,
    by: lost?.by.name ? lost.by : (apartment.owner ?? null),
    name: firstName((lost?.by.name || apartment.owner?.name) ?? t("collab.someone")),
    owner: firstName(apartment.owner?.name ?? ""),
    copyName,
    keep: () => keep.mutate(),
    keeping: keep.isPending,
    close: () => close.mutate(),
    closing: close.isPending,
  };
}
