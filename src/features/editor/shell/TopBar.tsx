import { Link } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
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
        <span className="mx-1.5 h-[22px] w-px bg-line" />
        <span role="status" className="flex items-center gap-1.5 px-1.5 text-[13px] text-muted max-lg:hidden">
          <Icon name={bar.statusIcon} size={16} strokeWidth={1.9} className="text-accent-ink" />
          {bar.status}
        </span>
        <AccountButton compact />
      </div>
    </header>
  );
}
