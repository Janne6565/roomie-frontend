import { Link } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import { Icon } from "@/components/Icon";
import { Modal } from "@/components/Modal";
import { DIAGNOSTICS_LEVELS, type DiagnosticsLevel } from "@/local/diagnosticsConsent";
import { ConsentDetail } from "./ConsentDetail";
import { ConsentLevelRow } from "./ConsentLevelRow";
import { LEVEL_KEY } from "./ConsentSlip";
import { useDiagnosticsDialogLogic } from "./useDiagnosticsDialogLogic";

const RECEIPT = {
  ANONYMOUS: "diagnostics.dialog.receiptAnonymous",
  FULL: "diagnostics.dialog.receiptFull",
  NOTHING: "diagnostics.dialog.receiptNothing",
} as const satisfies Record<DiagnosticsLevel, string>;

const LEGEND_ID = "diagnostics-dialog-legend";

/**
 * The diagnostics choice after the slip, opened from the account menu. The same three rows,
 * in the same order, described the same way, so the decision is recognisable. Withdrawal is
 * the same gesture as consent: one tap on another row, no confirmation, no plea.
 */
export function DiagnosticsDialog() {
  const { t, i18n } = useTranslation();
  const d = useDiagnosticsDialogLogic();

  const receipt =
    d.level === null
      ? t("diagnostics.dialog.receiptUnset")
      : t(RECEIPT[d.level], {
          date: new Intl.DateTimeFormat(i18n.language, { dateStyle: "medium" }).format(
            d.decidedAt ?? Date.now(),
          ),
        });

  return (
    <Modal
      open={d.open}
      onOpenChange={d.setOpen}
      title={t("diagnostics.dialog.title")}
      description={t("diagnostics.dialog.body")}
      closeLabel={t("common.close")}
      width={520}
    >
      <fieldset aria-labelledby={LEGEND_ID} className="m-0 flex flex-col gap-2 border-0 p-0">
        <span id={LEGEND_ID} className="sr-only">
          {t("diagnostics.dialog.title")}
        </span>
        {DIAGNOSTICS_LEVELS.map((level) => (
          <ConsentLevelRow
            key={level}
            level={level}
            name="diagnostics-dialog-level"
            selected={d.level === level}
            onSelect={d.choose}
            title={t(`diagnostics.level.${LEVEL_KEY[level]}.title`)}
            body={t(`diagnostics.level.${LEVEL_KEY[level]}.short`)}
          />
        ))}
      </fieldset>
      <p className="m-0 text-xs leading-normal text-pretty text-muted">{receipt}</p>

      <div className="border-t border-line pt-3">
        <button
          type="button"
          onClick={d.toggleDetail}
          aria-expanded={d.detailOpen}
          className="flex w-full cursor-pointer items-center justify-between gap-3 text-left text-[13px] font-semibold"
        >
          {t("diagnostics.detailLink")}
          <Icon name={d.detailOpen ? "chevDown" : "chevRight"} size={16} className="text-muted" />
        </button>
        {d.detailOpen && (
          <div className="mt-3">
            <ConsentDetail />
          </div>
        )}
      </div>

      <Link
        to="/privacy"
        onClick={() => d.setOpen(false)}
        className="text-[13px] font-semibold text-accent-ink no-underline"
      >
        {t("diagnostics.privacyPolicy")}
      </Link>
    </Modal>
  );
}
