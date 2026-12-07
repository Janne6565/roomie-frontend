import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/apartments/$apartmentId/")({
  beforeLoad: ({ params }) => {
    throw redirect({ to: "/apartments/$apartmentId/layout", params, replace: true });
  },
});
