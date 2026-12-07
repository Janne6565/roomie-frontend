import { createFileRoute } from "@tanstack/react-router";
import { FurnishMode } from "@/features/editor/furnish/FurnishMode";

export const Route = createFileRoute("/apartments/$apartmentId/furnish")({
  component: FurnishMode,
});
