import { createFileRoute } from "@tanstack/react-router";
import { WelcomePage } from "@/features/welcome";

interface WelcomeSearch {
  readonly oauthError?: "unavailable" | "failed";
  readonly mode?: "signIn" | "register";
}

export const Route = createFileRoute("/welcome")({
  validateSearch: (search: Record<string, unknown>): WelcomeSearch => ({
    oauthError:
      search.oauthError === "unavailable" || search.oauthError === "failed" ? search.oauthError : undefined,
    mode: search.mode === "register" ? "register" : undefined,
  }),
  component: WelcomePage,
});
