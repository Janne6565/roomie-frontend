const STARTED_KEY = "roomie-started";

/** Whether this browser has been past the welcome page, signed in or not. */
export function hasStarted(): boolean {
  return globalThis.localStorage?.getItem(STARTED_KEY) === "1";
}

export function markStarted(): void {
  globalThis.localStorage?.setItem(STARTED_KEY, "1");
}

/** Social sign-in is a full-page navigation; the callback sets the refresh cookie. */
export function oauthAuthorizeUrl(provider: string): string {
  return `/api/v1/auth/oauth/${encodeURIComponent(provider)}/authorize`;
}
