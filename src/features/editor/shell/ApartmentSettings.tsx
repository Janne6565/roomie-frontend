import * as Popover from "@radix-ui/react-popover";
import { type ReactNode, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { FormField } from "@/components/FormField";
import { Icon } from "@/components/Icon";
import { APARTMENT_ICONS, apartmentIcon } from "@/features/apartments/lib";
import { RoomHeightStepper } from "@/features/apartments/RoomHeightStepper";
import { cn } from "@/lib/utils";
import { updateApartmentMeta } from "@/local/apartments";
import type { LocalApartment } from "@/local/db";

/** Name, icon and room height, editable from the editor's title button. */
export function ApartmentSettings({
  apartment,
  children,
}: {
  readonly apartment: LocalApartment;
  readonly children: ReactNode;
}) {
  const { t } = useTranslation();
  const [name, setName] = useState(apartment.name);
  useEffect(() => setName(apartment.name), [apartment.name]);
  const commitName = () => {
    const trimmed = name.trim();
    if (trimmed && trimmed !== apartment.name) void updateApartmentMeta(apartment.id, { name: trimmed });
    else setName(apartment.name);
  };
  return (
    <Popover.Root>
      <Popover.Trigger asChild>{children}</Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          align="start"
          sideOffset={6}
          className="z-50 flex w-[360px] flex-col gap-4 rounded-[18px] border border-line bg-surface p-4 text-ink shadow-pop"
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
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}
