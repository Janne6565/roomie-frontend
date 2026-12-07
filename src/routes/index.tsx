import { createFileRoute, redirect } from "@tanstack/react-router";
import { hasStarted } from "@/lib/session";

export const Route = createFileRoute("/")({
  beforeLoad: ({ context }) => {
    const signedIn = context.store.getState().auth.status === "authenticated";
    throw redirect({ to: signedIn || hasStarted() ? "/apartments" : "/welcome", replace: true });
  },
});
