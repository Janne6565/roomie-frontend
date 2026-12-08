import { useTranslation } from "react-i18next";
import type { SharingDto } from "@/api/generated/model";
import { Button } from "@/components/Button";
import { Icon } from "@/components/Icon";
import { Segmented } from "@/components/Segmented";
import { relativeTime } from "@/lib/format";
import { createdToday, daysLeft, displayUrl, type JoinRole } from "./lib";
import { ExpiryMenu } from "./RoleMenu";
import type { ShareDialogState } from "./useShareDialogLogic";

/** The owner's link row: URL and copy, the role people join with, expiry and revoke. */
export function InviteLinkSection({
  share,
  sharing,
}: {
  readonly share: ShareDialogState;
  readonly sharing: SharingDto;
}) {
  const { t, i18n } = useTranslation();
  const invite = sharing.invite;
  const full = sharing.members.length >= sharing.maxMembers;
  if (!invite) {
    return (
      <section className="flex flex-col gap-2.5">
        <Label>{t("share.inviteLink")}</Label>
        <div className="flex items-center gap-3 rounded-xl border border-line bg-surface2 px-3.5 py-3">
          <Icon name="link" size={18} className="text-muted" />
          <span className="flex flex-1 flex-col gap-0.5">
            <span className="text-[13.5px] font-semibold">{t("share.noLink")}</span>
            <span className="text-xs text-muted">{t("share.noLinkBody")}</span>
          </span>
          <Button
            action="share.create-link"
            size="sm"
            icon="plus"
            loading={share.creatingLink}
            onClick={share.createLink}
          >
            {t("share.createLink")}
          </Button>
        </div>
      </section>
    );
  }
  const days = daysLeft(invite.expiresAt);
  const expiry =
    days === null
      ? t("share.neverExpires")
      : days === 0
        ? t("share.expiresToday")
        : t("share.expiresIn", { count: days });
  return (
    <section className="flex flex-col gap-2.5">
      <div className="flex items-center justify-between">
        <Label>{t("share.inviteLink")}</Label>
        <span className="flex items-center gap-1.5 text-xs text-muted">
          {full
            ? t("share.paused")
            : createdToday(invite)
              ? t("share.createdToday")
              : t("share.createdAgo", {
                  when: relativeTime(t, Date.parse(invite.createdAt), Date.now(), i18n.language),
                })}
          <span aria-hidden="true">·</span>
          <button
            type="button"
            aria-label={t("share.revokeLabel")}
            disabled={share.revoking}
            onClick={share.revoke}
            className="font-semibold text-danger hover:underline disabled:opacity-60"
          >
            {t("share.revoke")}
          </button>
        </span>
      </div>
      <div className="flex gap-2">
        <span className="flex h-10 min-w-0 flex-1 items-center gap-2 overflow-hidden rounded-[11px] border border-line2 bg-surface2 px-3 font-mono text-[12.5px] whitespace-nowrap text-ink">
          <Icon name="link" size={15} className="shrink-0 text-muted" />
          <span className="truncate">{share.url ? displayUrl(share.url) : ""}</span>
        </span>
        <Button
          size="md"
          icon={share.copied ? "check" : "copy"}
          variant="primary"
          disabled={full}
          onClick={() => void share.copy()}
          className={share.copied ? "bg-accent-soft text-accent-ink" : undefined}
        >
          {share.copied ? t("share.copied") : t("share.copyLink")}
        </Button>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-[12.5px] text-ink2">{t("share.peopleWhoJoin")}</span>
        <Segmented<JoinRole>
          size="sm"
          label={t("share.roleForJoiners")}
          value={invite.role === "VIEWER" ? "VIEWER" : "EDITOR"}
          onChange={share.setJoinRole}
          className="w-fit shrink-0 rounded-[10px]"
          options={[
            { value: "EDITOR", label: t("share.canEdit") },
            { value: "VIEWER", label: t("share.canView") },
          ]}
        />
        <ExpiryMenu
          expires={invite.expiresAt != null}
          current={expiry}
          label={t("share.expiry")}
          onChange={share.setExpires}
        />
      </div>
      <span className="text-xs text-muted">
        {full ? t("share.full", { max: sharing.maxMembers }) : t("share.noEmail")}
      </span>
    </section>
  );
}

export function Label({ children }: { readonly children: string }) {
  return <span className="text-[11px] font-bold tracking-[.06em] text-muted uppercase">{children}</span>;
}
