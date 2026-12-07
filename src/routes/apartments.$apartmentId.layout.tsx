import { createFileRoute } from "@tanstack/react-router";
import { LayoutMode } from "@/features/editor/layout/LayoutMode";

interface LayoutSearch {
  readonly start?: "image" | "area";
}

export const Route = createFileRoute("/apartments/$apartmentId/layout")({
  validateSearch: (search: Record<string, unknown>): LayoutSearch => ({
    start: search.start === "image" || search.start === "area" ? search.start : undefined,
  }),
  component: LayoutMode,
});
