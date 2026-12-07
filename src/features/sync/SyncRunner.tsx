import { useSyncRunner } from "./useSyncRunner";

/** Headless: keeps synced apartments in step with the account while someone is signed in. */
export function SyncRunner() {
  useSyncRunner();
  return null;
}
