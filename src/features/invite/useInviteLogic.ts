import { useMutation, useQuery } from "@tanstack/react-query";
import { useNavigate, useParams } from "@tanstack/react-router";
import { isAxiosError } from "axios";
import { getApartment } from "@/api/generated/apartments/apartments";
import { acceptInvite, previewInvite } from "@/api/generated/invites/invites";
import { requestSync } from "@/features/sync/requestSync";
import { markStarted, rememberInvite } from "@/lib/session";
import { storeServerCopy } from "@/local/sync";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { shareOpened, toastShown } from "@/store/uiSlice";

export type InviteView =
  | "loading"
  | "error"
  | "notFound"
  | "expired"
  | "revoked"
  | "full"
  | "owner"
  | "member"
  | "signedOut"
  | "ready";

export function useInviteLogic() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { token } = useParams({ from: "/invite/$token" });
  const auth = useAppSelector((s) => s.auth);
  const userId = auth.status === "authenticated" ? (auth.claims?.sub ?? null) : null;

  // Keyed by account: the same link says "join", "already in" or "yours" depending on who asks.
  const preview = useQuery({
    queryKey: ["invite", token, userId],
    queryFn: () => previewInvite(token),
    enabled: auth.status !== "unknown",
    retry: (count, error) => !isStatus(error, 404) && count < 2,
  });

  const open = (apartmentId: string) =>
    void navigate({ to: "/apartments/$apartmentId/layout", params: { apartmentId } });

  const join = useMutation({
    mutationFn: async () => {
      const accepted = await acceptInvite(token);
      // Pull it now rather than waiting for the next sync round, so the editor opens on it.
      if (userId) await storeServerCopy(await getApartment(accepted.apartmentId), userId, false);
      return accepted;
    },
    onSuccess: (accepted) => {
      markStarted();
      requestSync();
      dispatch(
        toastShown({
          kind: "success",
          message: "joined",
          values: { name: preview.data?.apartmentName ?? "" },
        }),
      );
      open(accepted.apartmentId);
    },
    onError: () => void preview.refetch(),
  });

  const data = preview.data;
  let view: InviteView;
  if (preview.isLoading || auth.status === "unknown") view = "loading";
  else if (preview.isError) view = isStatus(preview.error, 404) ? "notFound" : "error";
  else if (!data) view = "loading";
  else if (data.myRole === "OWNER") view = "owner";
  else if (data.myRole) view = "member";
  else if (data.status === "EXPIRED") view = "expired";
  else if (data.status === "REVOKED") view = "revoked";
  else if (data.status === "FULL") view = "full";
  else view = userId ? "ready" : "signedOut";

  return {
    view,
    token,
    invite: data,
    me: auth.claims,
    retry: () => void preview.refetch(),
    join: () => join.mutate(),
    joining: join.isPending,
    openApartment: () => data && open(data.apartmentId),
    manageSharing: () => {
      if (!data) return;
      open(data.apartmentId);
      dispatch(shareOpened(data.apartmentId));
    },
    /** Before leaving for sign-in, so the app comes back here afterwards. */
    beforeSignIn: () => rememberInvite(token),
    goToApartments: () => void navigate({ to: "/apartments" }),
    signInWithEmail: () => void navigate({ to: "/welcome" }),
    register: () => {
      rememberInvite(token);
      void navigate({ to: "/welcome", search: { mode: "register" } });
    },
  };
}

function isStatus(error: unknown, status: number): boolean {
  return isAxiosError(error) && error.response?.status === status;
}
