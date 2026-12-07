import { Link, useRouterState } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import { Icon } from "@/components/Icon";
import { firstName, roleOf } from "@/local/access";
import type { LocalApartment } from "@/local/db";

/** Explains the missing tools to a viewer, on Layout and Furnish; Walk needs no explaining. */
export function ViewOnlyBanner({ apartment }: { readonly apartment: LocalApartment }) {
  const { t } = useTranslation();
  const walking = useRouterState({ select: (s) => s.location.pathname.endsWith("/walk") });
  if (roleOf(apartment) !== "viewer" || walking || apartment.lostAccess) return null;
  return (
    <div
      role="note"
      className="pointer-events-auto absolute top-3.5 right-4 left-4 z-20 flex items-center gap-3 rounded-[14px] border border-line bg-surface px-3.5 py-2.5 shadow-card"
    >
      <span className="flex size-8 shrink-0 items-center justify-center rounded-[9px] bg-ink text-surface">
        <Icon name="eye" size={17} />
      </span>
      <span className="flex flex-1 flex-col gap-px text-[13px]">
        <b>{t("collab.viewOnly")}</b>
        <span className="text-muted">
          {t("collab.viewOnlyBody", { owner: firstName(apartment.owner?.name ?? t("collab.someone")) })}
        </span>
      </span>
      <Link
        to="/apartments/$apartmentId/walk"
        params={{ apartmentId: apartment.id }}
        className="flex h-[34px] items-center gap-1.5 rounded-[10px] bg-sunken px-3 text-[13px] font-semibold whitespace-nowrap text-ink no-underline"
      >
        <Icon name="person" size={16} />
        {t("collab.walkThrough")}
      </Link>
    </div>
  );
}
