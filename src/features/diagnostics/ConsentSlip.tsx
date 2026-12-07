import { Link } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import { Button, IconButton } from "@/components/Button";
import { cn } from "@/lib/utils";
import { CONSENT_UNDO_HOLD, DIAGNOSTICS_LEVELS, type DiagnosticsLevel } from "@/local/diagnosticsConsent";
import { ConsentDetail } from "./ConsentDetail";
import { ConsentLevelRow } from "./ConsentLevelRow";
import { type ConsentSlipState, useConsentSlipLogic } from "./useConsentSlipLogic";

export const LEVEL_KEY = {
  ANONYMOUS: "anonymous",
  FULL: "full",
  NOTHING: "nothing",
} as const satisfies Record<DiagnosticsLevel, string>;

const ACK = {
  ANONYMOUS: ["diagnostics.ack.anonymousTitle", "diagnostics.ack.anonymousBody"],
  FULL: ["diagnostics.ack.fullTitle", "diagnostics.ack.fullBody"],
  NOTHING: ["diagnostics.ack.nothingTitle", "diagnostics.ack.nothingBody"],
} as const satisfies Record<DiagnosticsLevel, readonly [string, string]>;

const TITLE_ID = "diagnostics-consent-title";

/**
 * The consent slip: a card laid on the page, not a modal.
 *
 * No scrim, no focus trap and no scroll lock, deliberately. A wall pushes people to click
 * whichever button gets rid of it fastest, which is the opposite of a free choice. An aside
 * rather than a dialog in the accessibility tree for the same reason.
 *
 * Shown to signed-out visitors too: the question is about this browser.
 */
export function ConsentSlip() {
  const { t } = useTranslation();
  const logic = useConsentSlipLogic();

  if (logic.stage === "HIDDEN") return null;

  const acknowledged = logic.stage === "ACKNOWLEDGED" && logic.saved !== null;

  return (
    <aside
      className="pointer-events-none fixed inset-x-0 bottom-0 z-40 flex justify-start p-4 sm:p-6"
      aria-label={t("diagnostics.title")}
    >
      <div
        className="pointer-events-auto max-h-[calc(100vh-32px)] w-full max-w-[500px] overflow-y-auto rounded-[16px] border border-line bg-surface text-ink shadow-pop"
        data-testid="consent-slip"
      >
        {/* On the acknowledgement the rule becomes the countdown to the slip closing itself.
            Keyed so a second Save after an Undo starts it from full again. */}
        <div
          key={acknowledged ? "countdown" : "rule"}
          className={cn("h-[3px] bg-accent", acknowledged && "roomie-countdown")}
          style={acknowledged ? { animationDuration: `${CONSENT_UNDO_HOLD}ms` } : undefined}
        />
        <div className="px-5 pt-4 pb-4">
          {acknowledged ? (
            <Acknowledgement logic={logic} />
          ) : logic.stage === "DETAIL" ? (
            <>
              <div className="mb-3 text-[17px] font-bold tracking-[-0.01em]">
                {t("diagnostics.detailLink")}
              </div>
              <ConsentDetail onBack={logic.closeDetail} />
            </>
          ) : (
            <Choice logic={logic} />
          )}
        </div>
      </div>
    </aside>
  );
}

function Choice({ logic }: { readonly logic: ConsentSlipState }) {
  const { t } = useTranslation();
  return (
    <>
      <div className="text-[11px] font-semibold tracking-[0.08em] text-muted uppercase">
        {t("diagnostics.eyebrow")}
      </div>
      <h2
        id={TITLE_ID}
        className="mt-1.5 mb-1.5 text-[17px] leading-tight font-bold tracking-[-0.01em] text-pretty"
      >
        {t("diagnostics.title")}
      </h2>
      <p className="m-0 text-[13px] leading-normal text-pretty text-muted">{t("diagnostics.body")}</p>

      <fieldset aria-labelledby={TITLE_ID} className="m-0 mt-3 flex flex-col gap-1.5 border-0 p-0">
        {DIAGNOSTICS_LEVELS.map((level) => (
          <ConsentLevelRow
            key={level}
            level={level}
            name="diagnostics-level"
            layout="inline"
            selected={logic.picked === level}
            onSelect={logic.pick}
            title={t(`diagnostics.level.${LEVEL_KEY[level]}.title`)}
            body={t(`diagnostics.level.${LEVEL_KEY[level]}.hint`)}
          />
        ))}
      </fieldset>

      <div className="mt-3 flex items-center gap-3">
        <Button
          size="md"
          onClick={logic.save}
          disabled={!logic.canSave}
          variant={logic.canSave ? "primary" : "secondary"}
        >
          {t("diagnostics.save")}
        </Button>
        {!logic.canSave && <span className="text-xs text-muted">{t("diagnostics.savePrompt")}</span>}
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-line pt-2.5 text-xs">
        <button
          type="button"
          onClick={logic.openDetail}
          className="cursor-pointer font-semibold text-accent-ink"
        >
          {t("diagnostics.detailLink")}
        </button>
        <span className="text-muted">·</span>
        <span className="text-muted">{t("diagnostics.provider")}</span>
        <span className="text-muted">·</span>
        <Link to="/privacy" className="font-semibold text-accent-ink no-underline">
          {t("diagnostics.privacyPolicy")}
        </Link>
      </div>
    </>
  );
}

function Acknowledgement({ logic }: { readonly logic: ConsentSlipState }) {
  const { t } = useTranslation();
  // ConsentSlip only renders this branch when `saved` is set.
  const [titleKey, bodyKey] = ACK[logic.saved as DiagnosticsLevel];
  return (
    <div className="flex items-center gap-3">
      <div className="min-w-0 flex-1">
        <div className="text-[13px] font-semibold">{t(titleKey)}</div>
        <div className="mt-0.5 text-xs leading-normal text-muted">{t(bodyKey)}</div>
      </div>
      <Button size="sm" variant="secondary" onClick={logic.undo}>
        {t("diagnostics.ack.undo")}
      </Button>
      {/* Closes the slip and KEEPS the choice; it is not a second Undo. */}
      <IconButton icon="x" label={t("diagnostics.ack.dismiss")} size={30} onClick={logic.dismiss} />
    </div>
  );
}
