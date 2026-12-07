import { Link } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import { Avatar, AvatarStack } from "@/components/Avatar";
import { Icon } from "@/components/Icon";
import { SyncBadge } from "@/components/SyncBadge";
import { PlanThumbnail } from "@/features/plan/PlanThumbnail";
import { formatArea, relativeTime } from "@/lib/format";
import { cn } from "@/lib/utils";
import { firstName, others, roleOf, sharedByMe, sharedWithMe } from "@/local/access";
import type { LocalApartment } from "@/local/db";
import { CardMenu } from "./CardMenu";
import { apartmentIcon } from "./lib";

interface ApartmentCardProps {
  readonly apartment: LocalApartment;
  readonly signedIn: boolean;
  readonly syncing: boolean;
  readonly onDelete: (apartment: LocalApartment) => Promise<void>;
  readonly onDuplicate: (apartment: LocalApartment) => Promise<void>;
  readonly onToggleSync: (apartment: LocalApartment) => Promise<void>;
  readonly userId: string | null;
  readonly onShare: (apartment: LocalApartment) => void;
  readonly onLeave: (apartment: LocalApartment) => void;
}

export function ApartmentCard(props: ApartmentCardProps) {
  const { apartment, signedIn, syncing, userId } = props;
  const { t, i18n } = useTranslation();
  const synced = apartment.syncEnabled;
  const withMe = sharedWithMe(apartment);
  const badge = !synced ? "local" : apartment.dirty && syncing ? "syncing" : withMe ? "shared" : "synced";
  const changedBy = apartment.changedBy && apartment.changedBy.id !== userId ? apartment.changedBy : null;
  return (
    <div className="group relative flex flex-col overflow-hidden rounded-[20px] bg-surface shadow-card transition-shadow focus-within:shadow-pop hover:shadow-pop">
      <Link
        to="/apartments/$apartmentId/layout"
        params={{ apartmentId: apartment.id }}
        className="absolute inset-0 z-0 rounded-[20px] outline-offset-2"
        aria-label={`${t("apartments.open")}: ${apartment.name}`}
      />
      <div className="pointer-events-none relative h-[196px] border-b border-line bg-surface2 p-[18px]">
        <PlanThumbnail plan={apartment.plan} />
        <SyncBadge
          state={badge}
          label={
            badge === "shared"
              ? t("collab.sharedWithYou")
              : t(badge === "local" ? "sync.local" : badge === "syncing" ? "sync.syncing" : "sync.synced")
          }
          className="absolute top-3 right-3"
        />
        <SharedChip apartment={apartment} userId={userId} />
      </div>
      <div className="pointer-events-none flex items-center gap-3 px-4 pt-4 pb-1.5">
        <span
          className={cn(
            "flex size-10 shrink-0 items-center justify-center rounded-xl",
            synced ? "bg-accent-soft text-accent-ink" : "bg-sunken text-ink2",
          )}
        >
          <Icon name={apartmentIcon(apartment.icon)} size={20} />
        </span>
        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span className="truncate text-base font-semibold">{apartment.name}</span>
          <span className="font-mono text-[13px] text-muted">
            {formatArea(apartment.areaSquareMetres)} · {t("apartments.rooms", { count: apartment.roomCount })}
          </span>
        </span>
        <span className="pointer-events-auto relative z-10">
          <CardMenu
            apartment={apartment}
            signedIn={signedIn}
            userId={userId}
            onDelete={props.onDelete}
            onDuplicate={props.onDuplicate}
            onToggleSync={props.onToggleSync}
            onShare={props.onShare}
            onLeave={props.onLeave}
          />
        </span>
      </div>
      <div className="pointer-events-none flex items-center justify-between pt-1.5 pr-4 pb-3.5 pl-[68px] text-[13px] text-muted">
        {changedBy && apartment.changedAt
          ? t("collab.editedBy", {
              name: firstName(changedBy.name),
              when: relativeTime(t, apartment.changedAt, Date.now(), i18n.language),
            })
          : t("apartments.edited", { when: relativeTime(t, apartment.updatedAt, Date.now(), i18n.language) })}
        {synced || !signedIn ? (
          <span className="flex items-center gap-1 font-semibold text-accent-ink">
            {t("apartments.open")}
            <Icon name="arrowRight" size={15} />
          </span>
        ) : (
          <button
            type="button"
            onClick={() => void props.onToggleSync(apartment)}
            className="pointer-events-auto relative z-10 flex items-center gap-1 font-semibold text-ink2 hover:text-accent-ink"
          >
            <Icon name="cloud" size={15} />
            {t("apartments.startSync")}
          </button>
        )}
      </div>
    </div>
  );
}

/** Bottom-left of the thumbnail: who else is in it, or whose it is. */
function SharedChip({
  apartment,
  userId,
}: {
  readonly apartment: LocalApartment;
  readonly userId: string | null;
}) {
  const { t } = useTranslation();
  const chip =
    "absolute bottom-2.5 left-3 flex items-center gap-2 rounded-full bg-surface py-[3px] pr-2.5 pl-1 text-xs whitespace-nowrap text-ink2 shadow-card";
  if (sharedWithMe(apartment) && apartment.owner) {
    const role = roleOf(apartment) === "viewer" ? "viewer" : "editor";
    return (
      <span className={chip}>
        <Avatar person={apartment.owner} size={22} />
        {t(`collab.ownerRole_${role}`, { name: firstName(apartment.owner.name) })}
      </span>
    );
  }
  if (sharedByMe(apartment)) {
    return (
      <span className={chip}>
        <AvatarStack people={others(apartment, userId) ?? []} size={22} />
        {t("collab.sharedByYou")}
      </span>
    );
  }
  return null;
}
