import { createFileRoute } from "@tanstack/react-router";
import { LegalPage } from "@/features/legal";

export const Route = createFileRoute("/impressum")({
  component: () => <LegalPage id="impressum" />,
});
