import { useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";
import { takePendingInvite } from "@/lib/session";
import { useAppSelector } from "@/store/hooks";

/** After signing in from an invite page, wherever sign-in lands, go back to the invite. */
export function PendingInviteRedirect() {
  const navigate = useNavigate();
  const signedIn = useAppSelector((s) => s.auth.status === "authenticated");
  useEffect(() => {
    if (!signedIn) return;
    const token = takePendingInvite();
    if (token) void navigate({ to: "/invite/$token", params: { token }, replace: true });
  }, [signedIn, navigate]);
  return null;
}
