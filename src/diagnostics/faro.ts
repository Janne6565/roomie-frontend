import type { Faro, TransportItem } from "@grafana/faro-web-sdk";
import { type DiagnosticsLevel, readDiagnosticsLevel } from "@/local/diagnosticsConsent";

/**
 * Frontend diagnostics, and the two shapes consent can take.
 *
 * Nothing here runs until somebody has answered the slip with ANONYMOUS or FULL. A browser
 * that answered NOTHING, or has not been asked, never downloads the SDK and never opens a
 * connection: only types are imported at the top, and Faro and its tracing arrive by
 * `import()` at the moment of consent. A build with no collector URL tree-shakes them away.
 *
 * THE MODE IS FIXED WHEN FARO STARTS, and the reason is a header. The collector refuses any
 * request without `x-faro-session-id`, and the transport fills that header from Faro's
 * *live* session meta, not from the item `beforeSend` receives. Stripping the session in
 * `beforeSend` would clean the payload and still send the real per-tab ID in the header.
 * So the two levels are two genuinely different configurations:
 *
 *   ANONYMOUS  session tracking off, and the session set to the constant `anonymous`. The
 *              collector gets the header it demands, but every anonymous browser sends the
 *              same value, so it distinguishes nobody. No tracing, no user actions.
 *   FULL       a random per-tab session, never persisted, the signed-in account, user
 *              actions and browser-to-backend traces.
 *
 * Faro cannot be re-initialised in the same document, so a change of level after it has
 * started is resolved in the safe direction only:
 *
 *   down (FULL to ANONYMOUS, or anything to NOTHING)  paused at once, until the next load
 *   up   (ANONYMOUS to FULL)                           keeps sending anonymously until the
 *                                                     next load, which under-collects
 *
 * It never sends more than the reader currently allows, and never later than the moment
 * they took it back.
 */

const COLLECTOR_URL = import.meta.env.VITE_FARO_COLLECTOR_URL as string | undefined;
/**
 * Matches the app as named in Grafana. The source-map plugin in vite.config.ts uses the same
 * name to stamp the bundle id, so the two must change together.
 */
export const FARO_APP_NAME = "Roomie";

/** What Faro's UserActionInstrumentation names the event for a completed action. */
const USER_ACTION_EVENT = "faro.user.action";

/** The session every anonymous browser shares. A label, not an identifier. */
const ANONYMOUS_SESSION_ID = "anonymous";

const RANK = { NOTHING: 0, ANONYMOUS: 1, FULL: 2 } as const satisfies Record<DiagnosticsLevel, number>;

function environment(): string {
  const host = globalThis.location?.hostname ?? "";
  if (host === "localhost" || host === "127.0.0.1") return "dev";
  return host.includes("-staging.") ? "staging" : "prod";
}

let faro: Faro | null = null;
/** Which level the running instance was configured for. Fixed for the life of the page. */
let startedAs: "ANONYMOUS" | "FULL" | null = null;
/** True while the SDK chunk is in flight, so two consents in a row cannot start it twice. */
let starting = false;
/** The account to attach once a FULL instance is running. */
let currentUserId: string | null = null;

/**
 * An invite token is a credential: whoever holds the link can join the apartment. It shows up
 * in the page URL on /invite/<token> and in the API calls to /api/v1/invites/<token>, so it is
 * cut out at every level, FULL included.
 */
const INVITE_TOKEN = /(\/invites?\/)[^/?#\s"'`]+/g;
/**
 * Query strings carry what somebody typed into the IKEA and Poly Pizza search. Neither is
 * needed to fix a crash, so the query is dropped from every URL at every level.
 */
const URL_QUERY = /((?:https?:\/\/|\/)[^\s"'`?#]*)\?[^\s"'`#]*/g;
/** A UUID anywhere: apartment ids in paths and API calls. */
const UUID = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/gi;

function scrubAlways(text: string): string {
  return text.replace(INVITE_TOKEN, "$1:token").replace(URL_QUERY, "$1");
}

/**
 * Which apartment somebody was looking at is not needed to fix a crash, and at the anonymous
 * level it is the one thing left in a URL that could tell two people apart.
 */
function scrubAnonymous(text: string): string {
  return scrubAlways(text).replace(UUID, ":id");
}

/** Applies `scrub` to every string inside a plain JSON value. Items are small, so this is cheap. */
function mapStrings<T>(value: T, scrub: (text: string) => string): T {
  if (typeof value === "string") return scrub(value) as T;
  if (Array.isArray(value)) return value.map((entry) => mapStrings(entry, scrub)) as T;
  if (value !== null && typeof value === "object") {
    const out: Record<string, unknown> = {};
    for (const [key, entry] of Object.entries(value)) out[key] = mapStrings(entry, scrub);
    return out as T;
  }
  return value;
}

/**
 * The last line of enforcement, on every item.
 *
 * `pause()` is what stops a downgraded instance; this is belt and braces behind it, and it
 * reads the stored level fresh rather than a captured one, so an item already queued is
 * judged by the answer that is true now. Invite tokens and search queries are removed at
 * both levels; at ANONYMOUS the account and every apartment id go too.
 */
export function applyLevel(item: TransportItem): TransportItem | null {
  const level = readDiagnosticsLevel();
  if (level === null || startedAs === null || RANK[level] < RANK[startedAs]) return null;
  if (startedAs === "FULL") {
    return {
      ...item,
      payload: mapStrings(item.payload, scrubAlways),
      meta: mapStrings(item.meta, scrubAlways),
    };
  }

  // Anonymous mode loads neither tracing nor user actions, so a trace or a user-action
  // event arriving here came some other way, and is dropped rather than trusted.
  if (item.type === "trace") return null;
  if (item.type === "event" && (item.payload as { name?: string }).name === USER_ACTION_EVENT) return null;
  const { user: _user, ...meta } = item.meta;
  return {
    ...item,
    payload: mapStrings(item.payload, scrubAnonymous),
    meta: mapStrings(meta, scrubAnonymous),
  };
}

/**
 * Start collecting, if this browser has consented and the build knows where to send.
 *
 * Also the place a change of level lands: once running, it pauses or resumes the instance
 * rather than starting another one.
 */
export function startDiagnostics(level: DiagnosticsLevel | null): void {
  if (faro !== null && startedAs !== null) {
    const allowed = level !== null && RANK[level] >= RANK[startedAs];
    if (allowed) faro.unpause();
    else faro.pause();
    return;
  }
  if (level !== "ANONYMOUS" && level !== "FULL") return;
  if (starting) return;
  if (COLLECTOR_URL === undefined || COLLECTOR_URL === "") return;
  starting = true;
  void load(COLLECTOR_URL);
}

async function load(url: string): Promise<void> {
  const [{ getWebInstrumentations, initializeFaro, UserActionInstrumentation }, { TracingInstrumentation }] =
    await Promise.all([import("@grafana/faro-web-sdk"), import("@grafana/faro-web-tracing")]);

  // Re-read after the await: somebody can press Undo, or change their mind in the dialog,
  // between consenting and the chunk arriving. Whatever is true now is what starts.
  const level = readDiagnosticsLevel();
  starting = false;
  if (level !== "ANONYMOUS" && level !== "FULL") return;

  const full = level === "FULL";
  startedAs = level;
  faro = initializeFaro({
    url,
    app: { name: FARO_APP_NAME, environment: environment() },
    sessionTracking: full ? { enabled: true, persistent: false } : { enabled: false },
    instrumentations: [
      // `getWebInstrumentations` always includes user actions and has no option to leave
      // them out, so at ANONYMOUS they are filtered by type: which buttons somebody presses
      // is listed as something only Full collects.
      ...getWebInstrumentations({ captureConsole: false }).filter(
        (instrumentation) => full || !(instrumentation instanceof UserActionInstrumentation),
      ),
      ...(full ? [new TracingInstrumentation()] : []),
    ],
    userActionsInstrumentation: {
      // The default 100 ms is measured from pointerdown, while every handler here runs on
      // click. A press held a moment too long would be discarded before its handler ran.
      initialActivityTimeout: 1000,
    },
    ignoreErrors: [
      // Layout quirks and cross-origin noise: harmless, and they would drown real errors.
      /^ResizeObserver loop limit exceeded$/,
      /^ResizeObserver loop completed with undelivered notifications$/,
      /^Script error\.$/,
      /chrome-extension:\/\//,
      /moz-extension:\/\//,
    ],
    ignoreUrls: [
      // Faro's own sends go to this origin through the nginx proxy. Without this the fetch
      // instrumentation would time every delivery: diagnostics reporting on itself.
      /\/faro\/collect/,
    ],
    beforeSend: applyLevel,
  });

  if (!full) faro.api.setSession({ id: ANONYMOUS_SESSION_ID });
  else if (currentUserId !== null) faro.api.setUser({ id: currentUserId });
}

/**
 * Attach or detach the signed-in account. A no-op unless the instance is running as FULL,
 * so an anonymous instance can never be handed an account id, whatever the caller does.
 */
export function setDiagnosticsUser(userId: string | null): void {
  currentUserId = userId;
  if (faro === null || startedAs !== "FULL") return;
  if (userId === null) faro.api.resetUser();
  else faro.api.setUser({ id: userId });
}

/** For tests: which mode the running instance was started in, if any. */
export function diagnosticsMode(): "ANONYMOUS" | "FULL" | null {
  return startedAs;
}
