import { createRootRouteWithContext, Outlet } from "@tanstack/react-router";
import { ConsentSlip, DiagnosticsDialog, DiagnosticsUserSync } from "@/features/diagnostics";
import { PendingInviteRedirect } from "@/features/invite";
import { LeaveDialog, ShareDialog } from "@/features/share";
import { SyncRunner } from "@/features/sync/SyncRunner";
import { ThemeSync } from "@/features/theme/ThemeSync";
import { Toasts } from "@/features/toasts/Toasts";
import type { store } from "@/store";

export interface RouterContext {
  readonly store: typeof store;
}

export const Route = createRootRouteWithContext<RouterContext>()({
  component: () => (
    <div className="h-full bg-bg text-ink">
      <ThemeSync />
      <SyncRunner />
      <PendingInviteRedirect />
      <Outlet />
      <ShareDialog />
      <LeaveDialog />
      <DiagnosticsUserSync />
      <DiagnosticsDialog />
      <ConsentSlip />
      <Toasts />
    </div>
  ),
});
