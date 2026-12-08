// Before React renders, so an error thrown during the first render is still caught. Reads the stored
// consent synchronously and does nothing at all if this browser has not answered, answered
// NOTHING, or the build was given no collector URL.
import { startDiagnostics } from "./diagnostics/faro";
import { readDiagnosticsLevel } from "./local/diagnosticsConsent";

startDiagnostics(readDiagnosticsLevel());

// Self-hosted fonts: loading them from Google would send every visitor's IP there without consent.
import "@fontsource-variable/dm-sans/wght.css";
import "@fontsource/dm-mono/400.css";
import "@fontsource/dm-mono/500.css";
import "./index.css";
import "./i18n/config";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createRouter, RouterProvider } from "@tanstack/react-router";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { Provider } from "react-redux";
import { refreshAccessToken } from "./api/axios-instance";
import { routeTree } from "./routeTree.gen";
import { store } from "./store";

const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: 1, staleTime: 60_000 } },
});

const router = createRouter({ routeTree, defaultPreload: "intent", context: { store } });

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}

const root = document.getElementById("root");
if (!root) throw new Error("No #root element");

// Restore the session from the refresh cookie before the first route guard runs. Offline, this
// fails fast and the app simply starts signed out: everything works locally anyway.
void refreshAccessToken().finally(() => {
  createRoot(root).render(
    <StrictMode>
      <Provider store={store}>
        <QueryClientProvider client={queryClient}>
          <RouterProvider router={router} />
        </QueryClientProvider>
      </Provider>
    </StrictMode>,
  );
});
