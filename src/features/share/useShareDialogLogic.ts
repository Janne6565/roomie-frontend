import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useLiveQuery } from "dexie-react-hooks";
import { useCallback, useEffect, useRef, useState } from "react";
import type { InviteSettingsAction, SharingDto } from "@/api/generated/model";
import {
  changeMemberRole,
  createInvite,
  getSharing,
  removeMember,
  restoreInvite,
  revokeInvite,
  updateInvite,
} from "@/api/generated/sharing/sharing";
import { toastActions } from "@/features/toasts/toastActions";
import { setSyncEnabled } from "@/local/apartments";
import { db } from "@/local/db";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { leaveOpened, shareOpened, toastShown } from "@/store/uiSlice";
import { inviteUrl, type JoinRole } from "./lib";

export type ShareView = "signedOut" | "local" | "syncing" | "offline" | "loading" | "error" | "ready";

const COPIED_MS = 2_000;

export function sharingKey(apartmentId: string | null) {
  return ["sharing", apartmentId] as const;
}

export function useShareDialogLogic() {
  const dispatch = useAppDispatch();
  const qc = useQueryClient();
  const apartmentId = useAppSelector((s) => s.ui.sharing);
  const userId = useAppSelector((s) =>
    s.auth.status === "authenticated" ? (s.auth.claims?.sub ?? null) : null,
  );
  const online = useAppSelector((s) => s.ui.online);
  const apartment = useLiveQuery(
    () => (apartmentId ? db.apartments.get(apartmentId) : undefined),
    [apartmentId],
  );
  const [syncRequested, setSyncRequested] = useState(false);
  const [copied, setCopied] = useState(false);
  const [confirmingRemove, setConfirmingRemove] = useState<string | null>(null);
  const autoCreated = useRef<string | null>(null);

  const pushed = !!apartment?.syncEnabled && apartment.revision !== null;
  const key = sharingKey(apartmentId);
  const query = useQuery({
    queryKey: key,
    queryFn: () => getSharing(apartmentId ?? ""),
    enabled: !!apartmentId && !!userId && pushed && online,
  });
  const sharing = query.data;
  const set = (data: SharingDto) => qc.setQueryData(key, data);
  const failed = () => dispatch(toastShown({ kind: "error", message: "shareFailed" }));

  const create = useMutation({
    mutationFn: (settings: InviteSettingsAction) => createInvite(apartmentId ?? "", settings),
    onSuccess: set,
    onError: failed,
  });
  const update = useMutation({
    mutationFn: (settings: InviteSettingsAction) => updateInvite(apartmentId ?? "", settings),
    onSuccess: set,
    onError: failed,
  });
  const restore = useMutation({
    mutationFn: () => restoreInvite(apartmentId ?? ""),
    onSuccess: set,
    onError: failed,
  });
  const revoke = useMutation({
    mutationFn: () => revokeInvite(apartmentId ?? ""),
    onSuccess: (data) => {
      set(data);
      toastActions.restore = () => restore.mutate();
      dispatch(toastShown({ kind: "info", message: "linkRevoked", action: "restore" }));
    },
    onError: failed,
  });
  const changeRole = useMutation({
    mutationFn: ({ memberId, role }: { memberId: string; role: JoinRole }) =>
      changeMemberRole(apartmentId ?? "", memberId, { role }),
    onSuccess: set,
    onError: failed,
  });
  const remove = useMutation({
    mutationFn: (memberId: string) => removeMember(apartmentId ?? "", memberId),
    onSuccess: () => {
      setConfirmingRemove(null);
      void qc.invalidateQueries({ queryKey: key });
    },
    onError: failed,
  });

  // An owner opening Share for the first time gets a link straight away, as the design shows;
  // after a revoke the "no active link" state stays until they ask for a new one.
  useEffect(() => {
    if (sharing?.role !== "OWNER" || sharing.invite || sharing.revokedInviteRestorable) return;
    if (autoCreated.current === sharing.apartmentId || create.isPending) return;
    autoCreated.current = sharing.apartmentId;
    create.mutate({ role: "EDITOR", expires: true });
  }, [sharing, create]);

  useEffect(() => {
    if (syncRequested && pushed) setSyncRequested(false);
  }, [syncRequested, pushed]);

  const close = useCallback(() => {
    dispatch(shareOpened(null));
    setConfirmingRemove(null);
    setCopied(false);
  }, [dispatch]);

  const syncAndShare = useCallback(async () => {
    if (!apartmentId || !userId) return;
    setSyncRequested(true);
    await setSyncEnabled(apartmentId, true, userId);
  }, [apartmentId, userId]);

  const url = sharing?.invite ? inviteUrl(sharing.invite.token) : null;
  const copy = useCallback(async () => {
    if (!url) return;
    await globalThis.navigator.clipboard.writeText(url);
    setCopied(true);
    dispatch(toastShown({ kind: "success", message: "linkCopied" }));
    globalThis.setTimeout(() => setCopied(false), COPIED_MS);
  }, [url, dispatch]);

  const settings = (patch: Partial<InviteSettingsAction>) => {
    const invite = sharing?.invite;
    if (!invite) return;
    update.mutate({
      role: (patch.role ?? invite.role) as JoinRole,
      expires: patch.expires ?? invite.expiresAt != null,
    });
  };

  let view: ShareView;
  if (!userId) view = "signedOut";
  else if (!apartment) view = "loading";
  else if (!apartment.syncEnabled) view = "local";
  else if (!pushed || syncRequested) view = online ? "syncing" : "offline";
  else if (!online) view = "offline";
  else if (query.isLoading) view = "loading";
  else if (query.isError || !sharing) view = "error";
  else view = "ready";

  return {
    open: apartmentId !== null,
    close,
    view,
    apartment,
    userId,
    sharing,
    url,
    copied,
    copy,
    retry: () => void query.refetch(),
    syncAndShare,
    createLink: () => create.mutate({ role: "EDITOR", expires: true }),
    creatingLink: create.isPending,
    setJoinRole: (role: JoinRole) => settings({ role }),
    setExpires: (expires: boolean) => settings({ expires }),
    revoke: () => revoke.mutate(),
    revoking: revoke.isPending,
    changeRole: (memberId: string, role: JoinRole) => changeRole.mutate({ memberId, role }),
    confirmingRemove,
    askRemove: setConfirmingRemove,
    remove: (memberId: string) => remove.mutate(memberId),
    removing: remove.isPending,
    leave: () => {
      if (apartmentId) dispatch(leaveOpened(apartmentId));
      close();
    },
  };
}

export type ShareDialogState = ReturnType<typeof useShareDialogLogic>;
