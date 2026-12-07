import { createFileRoute } from "@tanstack/react-router";
import { lazy, Suspense } from "react";

// three.js is the heaviest part of the bundle; only Walk needs it.
const WalkMode = lazy(() => import("@/features/editor/walk/WalkMode").then((m) => ({ default: m.WalkMode })));

export const Route = createFileRoute("/apartments/$apartmentId/walk")({
  component: () => (
    <Suspense fallback={<div className="flex-1 bg-[#131312]" />}>
      <WalkMode />
    </Suspense>
  ),
});
