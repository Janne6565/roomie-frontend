import * as Popover from "@radix-ui/react-popover";
import { type ReactNode, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { FormField } from "@/components/FormField";
import { Icon } from "@/components/Icon";
import { APARTMENT_ICONS, apartmentIcon } from "@/features/apartments/lib";
import { RoomHeightStepper } from "@/features/apartments/RoomHeightStepper";
import { cn } from "@/lib/utils";
import { firstName, roleOf } from "@/local/access";
import { updateApartmentMeta } from "@/local/apartments";
import type { LocalApartment } from "@/local/db";
import { useAppDispatch } from "@/store/hooks";
import { leaveOpened, shareOpened } from "@/store/uiSlice";

/** Name, icon and room height, editable from the editor's title button. */
export function ApartmentSettings({
  apartment,
  children,
}: {
  readonly apartment: LocalApartment;
  readonly children: ReactNode;
}) {
  const { t } = useTranslation();
  const dispatch = useAppDispatch();
  const role = roleOf(apartment);
  const [open, setOpen] = useState(false);
  const [name, setName] = useState(apartment.name);
  useEffect(() => setName(apartment.name), [apartment.name]);
  const commitName = () => {
    const trimmed = name.trim();
    if (trimmed && trimmed !== apartment.name) void updateApartmentMeta(apartment.id, { name: trimmed });
    else setName(apartment.name);
  };
  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <Popover.Trigger asChild>{children}</Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          align="start"
          sideOffset={6}
          className="z-50 flex w-[360px] flex-col gap-4 rounded-[18px] border border-line bg-surface p-4 text-ink shadow-pop"
        >
          <fieldset
            disabled={role === "viewer"}
            className="m-0 flex min-w-0 flex-col gap-4 border-0 p-0 disabled:opacity-70"
          >
            <FormField
              label={t("newApartment.name")}
              value={name}
              onChange={(e) => setName(e.target.value)}
              onBlur={commitName}
              onKeyDown={(e) => e.key === "Enter" && commitName()}
            />
            <div className="grid grid-cols-5 gap-1.5">
              {APARTMENT_ICONS.map((icon) => (
                <button
                  key={icon}
                  type="button"
                  aria-label={t(`newApartment.icons.${icon}`)}
                  aria-pressed={apartmentIcon(apartment.icon) === icon}
                  onClick={() => void updateApartmentMeta(apartment.id, { icon })}
                  className={cn(
                    "flex h-10 items-center justify-center rounded-xl",
                    apartment.icon === icon
                      ? "border-[1.5px] border-accent bg-accent-soft text-accent-ink"
                      : "border border-line text-ink2 hover:bg-surface2",
                  )}
                >
                  <Icon name={icon} size={18} />
                </button>
              ))}
            </div>
            <RoomHeightStepper
              value={apartment.roomHeight}
              onChange={(roomHeight) => void updateApartmentMeta(apartment.id, { roomHeight })}
            />
          </fieldset>
          <div className="-mx-1.5 -mb-1.5 flex flex-col gap-0.5 border-t border-line pt-1.5">
            <MenuRow
              icon="users"
              accent
              hint={
                role === "owner"
                  ? undefined
                  : t(`collab.peopleHint_${role}`, { owner: firstName(apartment.owner?.name ?? "") })
              }
              onClick={() => {
                setOpen(false);
                dispatch(shareOpened(apartment.id));
              }}
            >
              {role === "owner" ? t("share.open") : t("collab.peopleWithAccess")}
            </MenuRow>
            {role !== "owner" && (
              <MenuRow
                icon="logout"
                danger
                onClick={() => {
                  setOpen(false);
                  dispatch(leaveOpened(apartment.id));
                }}
              >
                {t("collab.leave")}
              </MenuRow>
            )}
          </div>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}

function MenuRow(props: {
  readonly icon: "users" | "logout";
  readonly onClick: () => void;
  readonly children: string;
  readonly hint?: string;
  readonly accent?: boolean;
  readonly danger?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={props.onClick}
      className={cn(
        "flex min-h-[38px] items-center gap-2.5 rounded-[9px] px-2.5 py-1.5 text-left text-[13.5px] font-medium hover:bg-sunken",
        props.accent && "font-semibold text-accent-ink",
        props.danger && "text-danger",
      )}
    >
      <Icon name={props.icon} size={16} />
      <span className="flex flex-col gap-px">
        {props.children}
        {props.hint && <span className="text-[11.5px] font-normal text-muted">{props.hint}</span>}
      </span>
    </button>
  );
}
