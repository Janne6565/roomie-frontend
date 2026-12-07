import { createFileRoute } from "@tanstack/react-router";
import { ApartmentsPage } from "@/features/apartments";
import { markStarted } from "@/lib/session";

interface ApartmentsSearch {
  readonly signedIn?: boolean;
  readonly new?: boolean;
}

export const Route = createFileRoute("/apartments/")({
  validateSearch: (search: Record<string, unknown>): ApartmentsSearch => ({
    signedIn: search.signedIn === 1 || search.signedIn === "1" || search.signedIn === true ? true : undefined,
    new: search.new === true || search.new === "1" || search.new === 1 ? true : undefined,
  }),
  beforeLoad: () => markStarted(),
  component: ApartmentsPage,
});
