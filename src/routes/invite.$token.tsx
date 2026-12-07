import { createFileRoute } from "@tanstack/react-router";
import { InvitePage } from "@/features/invite";

export const Route = createFileRoute("/invite/$token")({
  component: InvitePage,
});
