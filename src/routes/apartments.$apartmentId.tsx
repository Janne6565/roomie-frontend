import { createFileRoute } from "@tanstack/react-router";
import { EditorShell } from "@/features/editor/shell/EditorShell";
import { markStarted } from "@/lib/session";

export const Route = createFileRoute("/apartments/$apartmentId")({
  beforeLoad: () => markStarted(),
  component: EditorShell,
});
