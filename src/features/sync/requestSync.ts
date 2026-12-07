const EVENT = "roomie:sync-now";

/** Asks the sync runner for a round now instead of at its next tick. */
export function requestSync(): void {
  globalThis.dispatchEvent(new Event(EVENT));
}

export function onSyncRequested(handler: () => void): () => void {
  globalThis.addEventListener(EVENT, handler);
  return () => globalThis.removeEventListener(EVENT, handler);
}
