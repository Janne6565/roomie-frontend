import { useMutation } from "@tanstack/react-query";
import { useNavigate, useRouterState } from "@tanstack/react-router";
import { useLiveQuery } from "dexie-react-hooks";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { firstName } from "@/local/access";
import { db } from "@/local/db";
import { keepPrivateCopy, leaveApartment } from "@/local/sharing";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { leaveOpened, toastShown } from "@/store/uiSlice";

export function useLeaveLogic() {
  const { t } = useTranslation();
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const path = useRouterState({ select: (s) => s.location.pathname });
  const apartmentId = useAppSelector((s) => s.ui.leaving);
  const userId = useAppSelector((s) => s.auth.claims?.sub ?? null);
  const apartment = useLiveQuery(
    () => (apartmentId ? db.apartments.get(apartmentId) : undefined),
    [apartmentId],
  );
  const [keepCopy, setKeepCopy] = useState(false);

  const close = () => {
    dispatch(leaveOpened(null));
    setKeepCopy(false);
  };

  const leave = useMutation({
    mutationFn: async () => {
      if (!apartment || !userId) return;
      if (keepCopy) await keepPrivateCopy(apartment, t("share.copyName", { name: apartment.name }));
      await leaveApartment(apartment, userId);
    },
    onSuccess: () => {
      dispatch(toastShown({ kind: "info", message: "left", values: { name: apartment?.name ?? "" } }));
      if (apartmentId && path.startsWith(`/apartments/${apartmentId}`)) void navigate({ to: "/apartments" });
      close();
    },
    onError: () => dispatch(toastShown({ kind: "error", message: "shareFailed" })),
  });

  return {
    open: apartmentId !== null && apartment !== undefined,
    name: apartment?.name ?? "",
    owner: firstName(apartment?.owner?.name ?? ""),
    keepCopy,
    setKeepCopy,
    close,
    leave: () => leave.mutate(),
    leaving: leave.isPending,
  };
}
