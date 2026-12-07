import { useState } from "react";
import { useTranslation } from "react-i18next";
import type { MemberDto, SharingDto } from "@/api/generated/model";
import { Avatar, AvatarStack } from "@/components/Avatar";
import { Button, IconButton } from "@/components/Button";
import { Label } from "./InviteLinkSection";
import { orderMembers } from "./lib";
import { RoleMenu } from "./RoleMenu";
import type { ShareDialogState } from "./useShareDialogLogic";

/** Beyond this many people the list folds the rest into a stack, as the design's full state does. */
const FOLD_AFTER = 6;
const SHOWN_WHEN_FOLDED = 3;

export function MemberList({
  share,
  sharing,
  stale,
}: {
  readonly share: ShareDialogState;
  readonly sharing: SharingDto;
  /** Offline: the last known list, without actions. */
  readonly stale?: boolean;
}) {
  const { t } = useTranslation();
  const [expanded, setExpanded] = useState(false);
  const members = orderMembers(sharing.members, share.userId);
  const folded = !expanded && members.length > FOLD_AFTER;
  const shown = folded ? members.slice(0, SHOWN_WHEN_FOLDED) : members;
  const rest = members.slice(SHOWN_WHEN_FOLDED);
  return (
    <section className="flex flex-col gap-1">
      <div className="flex items-center justify-between pb-1">
        <Label>{t("share.peopleWithAccess")}</Label>
        <span className="font-mono text-xs text-muted">
          {stale
            ? t("share.lastKnown")
            : t("share.countOf", { count: members.length, max: sharing.maxMembers })}
        </span>
      </div>
      <div className="flex flex-col">
        {shown.map((member) => (
          <MemberRow key={member.userId} member={member} share={share} sharing={sharing} stale={stale} />
        ))}
        {folded && (
          <div className="flex items-center gap-3 px-1 py-2">
            <AvatarStack people={rest.map((m) => ({ id: m.userId, name: m.name }))} size={30} max={4} />
            <span className="flex-1 text-[13px] text-muted">
              {t("share.andMore", { count: rest.length })}
            </span>
            <Button size="sm" variant="ghost" onClick={() => setExpanded(true)}>
              {t("share.showAll")}
            </Button>
          </div>
        )}
      </div>
      {!stale && sharing.role === "OWNER" && members.length === 1 && (
        <p className="m-0 px-1 py-2 text-[13px] text-muted">{t("share.onlyYou")}</p>
      )}
    </section>
  );
}

function MemberRow({
  member,
  share,
  sharing,
  stale,
}: {
  readonly member: MemberDto;
  readonly share: ShareDialogState;
  readonly sharing: SharingDto;
  readonly stale?: boolean;
}) {
  const { t } = useTranslation();
  const me = member.userId === share.userId;
  const owner = member.role === "OWNER";
  const ownerView = sharing.role === "OWNER";
  const confirming = share.confirmingRemove === member.userId;
  const roleText = owner
    ? t("share.owner")
    : member.role === "EDITOR"
      ? t("share.canEdit")
      : t("share.canView");
  return (
    <div className="flex flex-col">
      <div className="flex items-center gap-3 px-1 py-2">
        <Avatar person={{ id: member.userId, name: member.name }} />
        <span className="flex min-w-0 flex-1 flex-col gap-px">
          <span className="flex items-center gap-1.5 text-[13.5px] font-semibold">
            <span className="truncate">{member.name}</span>
            {me && <Pill>{t("share.you")}</Pill>}
            {owner && <Pill accent>{t("share.owner")}</Pill>}
          </span>
          <span className="truncate text-xs text-muted">{member.email}</span>
        </span>
        {stale || owner || (!ownerView && !me) || confirming ? (
          !confirming && <span className="pr-1.5 text-[12.5px] text-muted">{roleText}</span>
        ) : ownerView ? (
          <>
            <RoleMenu
              value={member.role === "VIEWER" ? "VIEWER" : "EDITOR"}
              label={t("share.roleFor", { name: member.name })}
              onChange={(role) => share.changeRole(member.userId, role)}
            />
            <IconButton
              icon="userMinus"
              size={30}
              label={t("share.removeLabel", { name: member.name })}
              onClick={() => share.askRemove(member.userId)}
            />
          </>
        ) : (
          <>
            <span className="pr-1 text-[12.5px] text-muted">{roleText}</span>
            <Button
              size="sm"
              variant="ghost"
              className="text-danger hover:bg-danger-soft"
              onClick={share.leave}
            >
              {t("share.leave")}
            </Button>
          </>
        )}
        {confirming && (
          <span className="flex gap-1.5">
            <Button size="sm" variant="secondary" onClick={() => share.askRemove(null)}>
              {t("common.cancel")}
            </Button>
            <Button
              size="sm"
              variant="danger"
              loading={share.removing}
              onClick={() => share.remove(member.userId)}
            >
              {t("share.remove")}
            </Button>
          </span>
        )}
      </div>
      {confirming && (
        <p className="m-0 mb-1 ml-[50px] rounded-[10px] bg-danger-soft px-3 py-2 text-xs text-ink2">
          {t("share.removeConfirm", { name: member.name.split(" ")[0] })}
        </p>
      )}
    </div>
  );
}

function Pill({ children, accent }: { readonly children: string; readonly accent?: boolean }) {
  return (
    <span
      className={
        accent
          ? "inline-flex h-[22px] items-center rounded-full bg-accent-soft px-2 text-[11px] font-semibold whitespace-nowrap text-accent-ink"
          : "inline-flex h-[22px] items-center rounded-full border border-line2 px-2 text-[11px] font-semibold whitespace-nowrap text-muted"
      }
    >
      {children}
    </span>
  );
}
