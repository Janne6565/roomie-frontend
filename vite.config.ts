import { fileURLToPath, URL } from "node:url";
import faroUploader from "@grafana/faro-rollup-plugin";
import tailwindcss from "@tailwindcss/vite";
import { tanstackRouter } from "@tanstack/router-plugin/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

/**
 * Source maps go to Grafana, never to the browser. Only the image build sets these (from CI
 * variables and a build secret); anywhere else the build has no source maps and uploads nothing.
 * The plugin deletes the .map files once they are uploaded, and the Dockerfile checks again.
 */
const sourceMaps = {
  apiKey: process.env.FARO_API_KEY,
  endpoint: process.env.FARO_SOURCEMAP_ENDPOINT,
  appId: process.env.FARO_APP_ID,
  stackId: process.env.FARO_STACK_ID,
};
const uploadSourceMaps = Object.values(sourceMaps).every((value) => value !== undefined && value !== "");

export default defineConfig({
  plugins: [
    tanstackRouter({ target: "react", autoCodeSplitting: true }),
    react(),
    tailwindcss(),
    uploadSourceMaps &&
      faroUploader({
        // Must equal FARO_APP_NAME in src/diagnostics/faro.ts: the bundle id is keyed by it.
        appName: "Roomie",
        endpoint: sourceMaps.endpoint as string,
        apiKey: sourceMaps.apiKey as string,
        appId: sourceMaps.appId as string,
        stackId: sourceMaps.stackId as string,
        // The image build has no .git, so the commit comes in as a build arg.
        gitHash: process.env.GIT_SHA || undefined,
        gzipContents: true,
      }),
  ],
  resolve: {
    alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
  },
  server: {
    // Same origin in dev as in prod: the refresh cookie is path-scoped to /api/v1/auth.
    // :8090 is the backend's dev profile port (8080 is often taken by another local app).
    proxy: {
      "/api": "http://localhost:8090",
      // Diagnostics in dev, the same way nginx does it in prod: run with FARO_UPSTREAM set to
      // the collector URL and VITE_FARO_COLLECTOR_URL=/faro/collect.
      ...(process.env.FARO_UPSTREAM
        ? {
            "/faro/collect": {
              target: process.env.FARO_UPSTREAM,
              changeOrigin: true,
              ignorePath: true,
            },
          }
        : {}),
    },
  },
  build: {
    chunkSizeWarningLimit: 1500,
    // "hidden": the maps are written for the upload, but no bundle points at them.
    sourcemap: uploadSourceMaps ? "hidden" : false,
  },
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: ["./src/test/setup.ts"],
  },
});
