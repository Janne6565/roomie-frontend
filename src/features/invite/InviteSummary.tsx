import { useTranslation } from "react-i18next";
import type { InvitePreviewDto } from "@/api/generated/model";
import { Icon } from "@/components/Icon";
import { apartmentIcon } from "@/features/apartments/lib";
import { daysLeft } from "@/features/share/lib";
import { formatArea } from "@/lib/format";

/** The apartment being offered: icon, name, size and the role the link grants. */
export function InviteSummary({ invite }: { readonly invite: InvitePreviewDto }) {
  const { t } = useTranslation();
  const editor = invite.role === "EDITOR";
  return (
    <div className="flex items-center gap-3.5 rounded-2xl border border-line bg-surface2 p-3.5">
      <span className="flex size-12 shrink-0 items-center justify-center rounded-[14px] bg-accent-soft text-accent-ink">
        <Icon name={apartmentIcon(invite.apartmentIcon)} size={24} />
      </span>
      <span className="flex min-w-0 flex-1 flex-col gap-[3px]">
        <b className="truncate text-base">{invite.apartmentName}</b>
        <span className="font-mono text-[12.5px] text-muted">
          {t("invite.meta", {
            area: formatArea(invite.areaSquareMetres),
            rooms: t("apartments.rooms", { count: invite.roomCount }),
          })}
        </span>
      </span>
      <span className="flex h-[22px] items-center gap-[5px] rounded-full bg-accent-soft px-2 text-[11px] font-semibold whitespace-nowrap text-accent-ink">
        <Icon name={editor ? "pencil" : "eye"} size={12} />
        {editor ? t("share.canEdit") : t("share.canView")}
      </span>
    </div>
  );
}

export function ExpiryLine({ invite }: { readonly invite: InvitePreviewDto }) {
  const { t } = useTranslation();
  const days = daysLeft(invite.expiresAt);
  return (
    <span className="flex items-center gap-1.5 text-[12.5px] text-muted">
      <Icon name="clock" size={14} />
      {days === null
        ? t("invite.neverExpires")
        : days <= 0
          ? t("invite.expiresToday")
          : t("invite.expiresIn", { count: days })}
    </span>
  );
}
