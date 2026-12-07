import { createRootRouteWithContext, Outlet } from "@tanstack/react-router";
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
      <Outlet />
      <Toasts />
    </div>
  ),
});
