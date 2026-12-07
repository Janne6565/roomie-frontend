import { useTranslation } from "react-i18next";
import { Avatar } from "@/components/Avatar";
import { Button, IconButton } from "@/components/Button";
import { Icon } from "@/components/Icon";
import { relativeTime } from "@/lib/format";
import { firstName } from "@/local/access";
import type { LocalApartment } from "@/local/db";
import { useConflictLogic } from "./useConflictLogic";

/** Non-blocking card over the canvas while someone else's save and this device's edits disagree. */
export function ConflictCard({ apartment }: { readonly apartment: LocalApartment }) {
  const { t, i18n } = useTranslation();
  const c = useConflictLogic(apartment);
  if (c.step === "hidden") return null;
  const name = firstName(c.by?.name ?? t("collab.someone"));
  const by = c.by ?? { id: "", name };
  const when = c.at ? relativeTime(t, c.at, Date.now(), i18n.language) : "";
  return (
    <div
      role="alert"
      className="absolute top-3.5 left-1/2 z-30 flex w-[600px] max-w-[calc(100%-32px)] -translate-x-1/2 flex-col gap-3 rounded-2xl border border-line bg-surface px-[18px] py-4 text-ink shadow-pop"
    >
      <div className="flex items-start gap-3">
        {c.step === "failed" ? (
          <Icon name="cloudOff" size={22} className="mt-1.5 text-danger" />
        ) : (
          <Avatar person={by} />
        )}
        <span className="flex flex-1 flex-col gap-[3px]">
          <b className="text-[15px]">
            {c.step === "preview"
              ? t("collab.previewTitle", { name })
              : c.step === "keeping"
                ? t("collab.keepingTitle")
                : c.step === "failed"
                  ? t("collab.failedTitle")
                  : t("collab.conflictTitle", { name })}
          </b>
          <span className="text-[13px] leading-[1.45] text-muted">
            {c.step === "preview"
              ? t("collab.previewBody")
              : c.step === "keeping"
                ? t("collab.keepingBody", { name })
                : c.step === "failed"
                  ? t("collab.failedBody")
                  : t("collab.conflictBody", { when })}
          </span>
        </span>
        {c.step === "choose" && (
          <IconButton icon="x" size={30} label={t("collab.hideForNow")} onClick={c.hide} />
        )}
      </div>
      <ConflictActions c={c} name={name} />
    </div>
  );
}

function ConflictActions({
  c,
  name,
}: {
  readonly c: ReturnType<typeof useConflictLogic>;
  readonly name: string;
}) {
  const { t } = useTranslation();
  if (c.step === "keeping") {
    return (
      <div className="ml-[46px] h-1 overflow-hidden rounded bg-sunken">
        <div className="h-full w-[70%] animate-pulse rounded bg-accent" />
      </div>
    );
  }
  if (c.step === "failed") {
    return (
      <div className="ml-[34px] flex gap-2">
        <Button size="sm" variant="secondary" icon="refresh" onClick={c.retry}>
          {t("share.tryAgain")}
        </Button>
        <Button size="sm" variant="ghost" onClick={c.decideLater}>
          {t("collab.decideLater")}
        </Button>
      </div>
    );
  }
  if (c.step === "preview") {
    return (
      <div className="ml-[46px] flex flex-wrap gap-2">
        <Button size="sm" variant="secondary" onClick={c.backToMine}>
          {t("collab.backToMine")}
        </Button>
        <Button size="sm" loading={c.theirsBusy} onClick={c.useTheirs}>
          {t("collab.useTheirs")}
        </Button>
        <Button size="sm" variant="ghost" disabled={c.theirsBusy} onClick={c.useTheirsKeepCopy}>
          {t("collab.useTheirsKeepCopy")}
        </Button>
      </div>
    );
  }
  return (
    <>
      <div className="ml-[46px] grid grid-cols-2 gap-2 max-sm:grid-cols-1">
        <Choice title={t("collab.keepMine")} hint={t("collab.keepMineHint", { name })} onClick={c.keepMine} />
        <Choice
          title={t("collab.useTheirs")}
          hint={t("collab.useTheirsHint", { name })}
          onClick={c.useTheirs}
          busy={c.theirsBusy}
        />
      </div>
      <div className="ml-[46px] flex flex-wrap gap-3.5 text-[13px]">
        <LinkButton icon="eye" onClick={c.previewTheirs} busy={c.previewLoading}>
          {t("collab.previewTheirs")}
        </LinkButton>
        <LinkButton icon="copy" onClick={c.useTheirsKeepCopy} busy={c.theirsBusy}>
          {t("collab.useTheirsKeepCopy")}
        </LinkButton>
      </div>
    </>
  );
}

function Choice(props: {
  readonly title: string;
  readonly hint: string;
  readonly onClick: () => void;
  readonly busy?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={props.onClick}
      disabled={props.busy}
      className="flex flex-col gap-0.5 rounded-xl border border-line2 bg-surface px-3 py-2.5 text-left text-sm font-semibold text-ink hover:bg-surface2 disabled:opacity-60"
    >
      {props.title}
      <span className="text-xs font-normal text-muted">{props.hint}</span>
    </button>
  );
}

function LinkButton(props: {
  readonly icon: "eye" | "copy";
  readonly onClick: () => void;
  readonly busy?: boolean;
  readonly children: string;
}) {
  return (
    <button
      type="button"
      onClick={props.onClick}
      disabled={props.busy}
      className="flex items-center gap-1.5 font-semibold text-accent-ink hover:underline disabled:opacity-60"
    >
      <Icon
        name={props.busy ? "refresh" : props.icon}
        size={15}
        className={props.busy ? "animate-spin" : undefined}
      />
      {props.children}
    </button>
  );
}
