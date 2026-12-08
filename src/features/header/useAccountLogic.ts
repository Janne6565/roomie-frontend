import { useNavigate } from "@tanstack/react-router";
import { signOutEverywhere } from "@/api/generated/account/account";
import { logout } from "@/api/generated/auth/auth";
import type { IconName } from "@/components/Icon";
import { signedOut } from "@/store/authSlice";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { diagnosticsOpened, toastShown } from "@/store/uiSlice";

export function useAccountLogic() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const claims = useAppSelector((s) => s.auth.claims);
  const sync = useAppSelector((s) => s.sync.status);
  const online = useAppSelector((s) => s.ui.online);
  const signedIn = claims !== null;

  const status: {
    statusKey: "sync.allSynced" | "sync.syncing" | "sync.paused" | "sync.offline";
    statusIcon: IconName;
  } = !online
    ? { statusKey: "sync.offline", statusIcon: "wifiOff" }
    : sync === "syncing"
      ? { statusKey: "sync.syncing", statusIcon: "refresh" }
      : sync === "failed"
        ? { statusKey: "sync.paused", statusIcon: "cloudOff" }
        : { statusKey: "sync.allSynced", statusIcon: "cloudCheck" };

  const finishSignOut = () => {
    dispatch(signedOut());
    dispatch(toastShown({ kind: "info", message: "signedOut" }));
  };

  return {
    signedIn,
    name: claims?.name ?? null,
    email: claims?.email ?? null,
    ...(signedIn ? status : { statusKey: "sync.allSynced" as const, statusIcon: "device" as IconName }),
    signIn: () => void navigate({ to: "/welcome" }),
    openDiagnostics: () => dispatch(diagnosticsOpened(true)),
    signOut: () => void logout().finally(finishSignOut),
    signOutEverywhere: () => void signOutEverywhere().finally(() => void logout().finally(finishSignOut)),
  };
}
