import { Link } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/Button";
import { Icon } from "@/components/Icon";
import { formatArea } from "@/lib/format";
import type { LocalApartment } from "@/local/db";
import type { ShareDialogState } from "./useShareDialogLogic";

/** Not signed in: three numbered steps and the way in. */
export function SignedOutGate({ share }: { readonly share: ShareDialogState }) {
  const { t } = useTranslation();
  const steps = [t("share.signInStep1"), t("share.signInStep2"), t("share.signInStep3")];
  return (
    <>
      <ol className="m-0 flex list-none flex-col gap-2.5 p-0">
        {steps.map((step, i) => (
          <li key={step} className="flex items-center gap-3 text-[13.5px] text-ink2">
            <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-accent-soft font-mono text-xs font-medium text-accent-ink">
              {i + 1}
            </span>
            {step}
          </li>
        ))}
      </ol>
      <p className="m-0 text-xs text-muted">{t("share.signInFoot")}</p>
      <div className="flex justify-end gap-2">
        <Button variant="ghost" size="md" onClick={share.close}>
          {t("share.notNow")}
        </Button>
        <Link to="/welcome" onClick={share.close}>
          <Button variant="secondary" size="md">
            {t("share.createAccount")}
          </Button>
        </Link>
        <Link to="/welcome" onClick={share.close}>
          <Button size="md">{t("share.signIn")}</Button>
        </Link>
      </div>
    </>
  );
}

/** On this device only, or syncing for the first time. */
export function LocalGate({
  share,
  apartment,
}: {
  readonly share: ShareDialogState;
  readonly apartment: LocalApartment;
}) {
  const { t } = useTranslation();
  const syncing = share.view === "syncing";
  return (
    <>
      <div className="flex items-center gap-3 rounded-[14px] border border-line bg-surface2 px-3.5 py-3">
        <Icon name="house" size={20} className="text-ink2" />
        <span className="flex flex-1 flex-col gap-0.5">
          <span className="text-sm font-semibold">{apartment.name}</span>
          <span className="font-mono text-xs text-muted">
            {t("share.localMeta", { area: formatArea(apartment.areaSquareMetres) })}
          </span>
        </span>
        {syncing ? (
          <span className="flex items-center gap-1.5 text-xs font-semibold text-accent-ink">
            <Icon name="refresh" size={14} className="animate-spin" />
            {t("share.syncing")}
          </span>
        ) : (
          <span className="flex h-[26px] items-center gap-1.5 rounded-full border border-line2 px-2.5 text-xs font-semibold text-ink2">
            <Icon name="device" size={14} />
            {t("sync.local")}
          </span>
        )}
      </div>
      {syncing ? (
        <ol className="m-0 flex list-none flex-col gap-2 p-0 text-[13px]">
          <li className="flex items-center gap-2.5 text-ink2">
            <Icon name="refresh" size={15} className="animate-spin text-accent-ink" />
            {t("share.stepBackedUp")}
          </li>
          <li className="flex items-center gap-2.5 text-muted">
            <Icon name="link" size={15} />
            {t("share.stepCreatingLink")}
          </li>
        </ol>
      ) : (
        <>
          <p className="m-0 text-[13px] leading-[1.5] text-ink2">{t("share.localBody")}</p>
          <p className="m-0 flex gap-2 text-xs text-muted">
            <Icon name="image" size={15} />
            {t("share.localUnderlay")}
          </p>
        </>
      )}
      <div className="flex justify-end gap-2">
        <Button variant="secondary" size="md" onClick={share.close}>
          {t("common.cancel")}
        </Button>
        <Button size="md" icon="cloud" loading={syncing} onClick={() => void share.syncAndShare()}>
          {syncing ? t("share.syncing") : t("share.syncAndShare")}
        </Button>
      </div>
    </>
  );
}

export function ErrorGate({ share }: { readonly share: ShareDialogState }) {
  const { t } = useTranslation();
  return (
    <div className="flex flex-col items-center gap-3 py-6 text-center">
      <Icon name="cloudOff" size={28} className="text-muted" />
      <span className="text-[15px] font-semibold">{t("share.errorTitle")}</span>
      <span className="max-w-[360px] text-[13px] text-muted">{t("share.errorBody")}</span>
      <Button variant="secondary" size="md" icon="refresh" onClick={share.retry}>
        {t("share.tryAgain")}
      </Button>
    </div>
  );
}

export function OfflineNote() {
  const { t } = useTranslation();
  return (
    <div className="flex gap-3 rounded-xl border border-line bg-surface2 px-3.5 py-3">
      <Icon name="wifiOff" size={18} className="mt-0.5 text-muted" />
      <span className="flex flex-col gap-0.5">
        <span className="text-[13.5px] font-semibold">{t("share.offlineTitle")}</span>
        <span className="text-xs leading-[1.45] text-muted">{t("share.offlineBody")}</span>
      </span>
    </div>
  );
}

export function LoadingRows() {
  return (
    <div className="flex flex-col gap-3" aria-busy="true">
      <div className="h-10 animate-pulse rounded-[11px] bg-sunken" />
      {[0, 1, 2].map((i) => (
        <div key={i} className="flex items-center gap-3">
          <div className="size-[34px] animate-pulse rounded-full bg-sunken" />
          <div className="h-3 w-40 animate-pulse rounded bg-sunken" />
        </div>
      ))}
    </div>
  );
}
