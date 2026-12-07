import { useNavigate, useSearch } from "@tanstack/react-router";
import { useCallback } from "react";
import { markStarted } from "@/lib/session";

export function useWelcomeLogic() {
  const navigate = useNavigate();
  const { oauthError } = useSearch({ from: "/welcome" });
  const continueLocally = useCallback(() => {
    markStarted();
    void navigate({ to: "/apartments" });
  }, [navigate]);
  return { continueLocally, oauthError };
}
