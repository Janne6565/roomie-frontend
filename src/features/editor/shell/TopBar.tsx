import { Link } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import { AvatarStack } from "@/components/Avatar";
import { IconButton } from "@/components/Button";
import { Icon, type IconName } from "@/components/Icon";
import { LogoMark } from "@/components/Logo";
import { AccountButton } from "@/features/header/AccountButton";
import { formatArea } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { LocalApartment } from "@/local/db";
import { ApartmentSettings } from "./ApartmentSettings";
import { useTopBarLogic } from "./useTopBarLogic";

const MODES: readonly { id: "layout" | "furnish" | "walk"; icon: IconName; key: string }[] = [
  { id: "layout", icon: "wall", key: "1" },
  { id: "furnish", icon: "sofa", key: "2" },
  { id: "walk", icon: "person", key: "3" },
];

export function TopBar({ apartment }: { readonly apartment: LocalApartment }) {
  const { t } = useTranslation();
  const bar = useTopBarLogic(apartment);
  return (
    <header className="flex min-h-14 flex-wrap items-center justify-between gap-3 border-b border-line bg-surface px-3 py-2">
      <div className="flex min-w-[260px] flex-1 items-center gap-2">
        <Link to="/apartments" aria-label={t("editor.back")} title={t("editor.back")}>
          <LogoMark size={36} />
        </Link>
        <ApartmentSettings apartment={apartment}>
          <button
            type="button"
            className="flex h-9 items-center gap-2 rounded-[10px] px-2.5 text-[15px] font-semibold text-ink hover:bg-sunken"
          >
            <span className="max-w-[260px] truncate">{apartment.name}</span>
            <span className="font-mono text-xs font-normal text-muted">
              {formatArea(bar.area)} · h {apartment.roomHeight.toFixed(2)} m
            </span>
            <Icon name="chevDown" size={16} className="text-muted" />
          </button>
        </ApartmentSettings>
        {bar.viewer && (
          <span className="flex h-[26px] items-center gap-[5px] rounded-full bg-ink px-2.5 text-xs font-semibold whitespace-nowrap text-surface">
            <Icon name="eye" size={14} />
            {t("collab.viewOnly")}
          </span>
        )}
      </div>
      <nav aria-label={t("editor.modeNav")} className="flex rounded-xl bg-sunken p-[3px]">
        {MODES.map((m) => (
          <Link
            key={m.id}
            to={`/apartments/$apartmentId/${m.id}`}
            params={{ apartmentId: apartment.id }}
            className={cn(
              "flex h-[34px] items-center gap-[7px] rounded-[9px] px-4 text-sm no-underline",
              bar.mode === m.id
                ? "bg-surface font-semibold text-ink shadow-card"
                : "font-medium text-muted hover:text-ink2",
            )}
            aria-current={bar.mode === m.id ? "page" : undefined}
          >
            <Icon name={m.icon} size={17} />
            {t(`editor.modes.${m.id}`)}
            <span className="font-mono text-[11px] text-muted">{m.key}</span>
          </Link>
        ))}
      </nav>
      <div className="flex min-w-[260px] flex-1 items-center justify-end gap-1.5">
        {!bar.viewer && (
          <>
            <IconButton
              icon="undo"
              label={`${t("common.undo")} (⌘Z)`}
              disabled={!bar.canUndo}
              onClick={bar.undo}
            />
            <IconButton
              icon="redo"
              label={`${t("common.redo")} (⇧⌘Z)`}
              disabled={!bar.canRedo}
              onClick={bar.redo}
            />
            <span className="mx-1 h-[22px] w-px bg-line" />
          </>
        )}
        <SaveStatusChip status={bar.status} />
        {bar.people.length > 0 ? (
          <button
            type="button"
            onClick={bar.openShare}
            aria-label={t("share.peopleLabel", { count: bar.peopleCount })}
            title={t("share.peopleLabel", { count: bar.peopleCount })}
            className="flex h-9 items-center gap-1.5 rounded-[10px] border border-line bg-surface pr-2 pl-1.5 hover:bg-surface2"
          >
            <AvatarStack people={bar.people} />
            <span className="font-mono text-xs font-medium text-ink2">{bar.peopleCount}</span>
          </button>
        ) : (
          bar.owner && (
            <button
              type="button"
              onClick={bar.openShare}
              className="flex h-9 items-center gap-1.5 rounded-[10px] border border-line bg-surface px-3 text-[13px] font-semibold text-ink hover:bg-surface2"
            >
              <Icon name="users" size={16} />
              {t("share.button")}
            </button>
          )
        )}
        <AccountButton compact />
      </div>
    </header>
  );
}

function SaveStatusChip({ status }: { readonly status: ReturnType<typeof useTopBarLogic>["status"] }) {
  return (
    <span
      role="status"
      className={cn(
        "flex h-[30px] items-center gap-1.5 rounded-[9px] px-2.5 text-[13px] whitespace-nowrap max-xl:hidden",
        status.alert ? "bg-sunken text-ink2" : "text-muted",
      )}
    >
      <Icon
        name={status.icon}
        size={16}
        strokeWidth={1.9}
        className={
          status.alert ? "text-ink" : status.icon === "cloudCheck" ? "text-accent-ink" : "text-muted"
        }
      />
      <b className={cn(status.alert ? "font-bold text-ink" : "font-medium text-ink2")}>{status.lead}</b>
      {status.rest}
      {status.time && <span className="font-mono text-xs text-muted">{status.time}</span>}
    </span>
  );
}
