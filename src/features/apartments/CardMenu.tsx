import * as Menu from "@radix-ui/react-dropdown-menu";
import { useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { IconButton } from "@/components/Button";
import { Icon, type IconName } from "@/components/Icon";
import { firstName, others, roleOf, sharedByMe } from "@/local/access";
import type { LocalApartment } from "@/local/db";
import { DeleteDialog } from "./DeleteDialog";

interface CardMenuProps {
  readonly apartment: LocalApartment;
  readonly signedIn: boolean;
  readonly userId: string | null;
  readonly onDelete: (apartment: LocalApartment) => Promise<void>;
  readonly onDuplicate: (apartment: LocalApartment) => Promise<void>;
  readonly onToggleSync: (apartment: LocalApartment) => Promise<void>;
  readonly onShare: (apartment: LocalApartment) => void;
  readonly onLeave: (apartment: LocalApartment) => void;
}

export function CardMenu(props: CardMenuProps) {
  const { apartment, signedIn, userId } = props;
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [confirming, setConfirming] = useState(false);
  const role = roleOf(apartment);
  const shared = sharedByMe(apartment);
  const names = (others(apartment, userId) ?? []).map((p) => firstName(p.name));
  const owner = firstName(apartment.owner?.name ?? "");
  return (
    <>
      <Menu.Root>
        <Menu.Trigger asChild>
          <IconButton icon="more" label={t("apartments.actions", { name: apartment.name })} />
        </Menu.Trigger>
        <Menu.Portal>
          <Menu.Content
            align="end"
            sideOffset={6}
            className="z-50 min-w-[250px] rounded-[14px] border border-line bg-surface p-1.5 text-[13.5px] text-ink shadow-pop"
          >
            {role === "owner" ? (
              <>
                <Item
                  icon="users"
                  onSelect={() => props.onShare(apartment)}
                  hint={shared ? t("collab.menuPeople", { count: apartment.people?.length ?? 0 }) : undefined}
                >
                  {t("collab.menuShare")}
                </Item>
                {!shared && (
                  <Item
                    icon={apartment.syncEnabled ? "device" : "cloud"}
                    onSelect={() => void props.onToggleSync(apartment)}
                  >
                    {apartment.syncEnabled
                      ? t("apartments.stopSync")
                      : signedIn
                        ? t("apartments.startSync")
                        : t("account.signIn")}
                  </Item>
                )}
                <Item icon="copy" onSelect={() => void props.onDuplicate(apartment)}>
                  {t("apartments.duplicate")}
                </Item>
                <Menu.Separator className="mx-1.5 my-1 h-px bg-line" />
                <Item
                  icon="trash"
                  danger
                  onSelect={() => setConfirming(true)}
                  hint={
                    shared
                      ? t("collab.deleteForEveryoneHint", { names: names.join(", "), count: names.length })
                      : undefined
                  }
                >
                  {shared ? t("collab.deleteForEveryone") : t("common.delete")}
                </Item>
              </>
            ) : (
              <>
                <Item
                  icon="arrowRight"
                  onSelect={() =>
                    void navigate({
                      to: "/apartments/$apartmentId/layout",
                      params: { apartmentId: apartment.id },
                    })
                  }
                >
                  {t("apartments.open")}
                </Item>
                <Item
                  icon="users"
                  onSelect={() => props.onShare(apartment)}
                  hint={t(`collab.peopleHint_${role}`, { owner })}
                >
                  {t("collab.peopleWithAccess")}
                </Item>
                <Item
                  icon="copy"
                  onSelect={() => void props.onDuplicate(apartment)}
                  hint={t("apartments.duplicateSharedHint")}
                >
                  {t("apartments.duplicateShared")}
                </Item>
                <Menu.Separator className="mx-1.5 my-1 h-px bg-line" />
                <Item
                  icon="logout"
                  danger
                  onSelect={() => props.onLeave(apartment)}
                  hint={t("collab.leaveHint")}
                >
                  {t("collab.leave")}
                </Item>
              </>
            )}
          </Menu.Content>
        </Menu.Portal>
      </Menu.Root>
      <DeleteDialog
        apartment={apartment}
        open={confirming}
        onOpenChange={setConfirming}
        names={shared ? names : null}
        onDelete={props.onDelete}
      />
    </>
  );
}

function Item(props: {
  readonly icon: IconName;
  readonly danger?: boolean;
  readonly hint?: string;
  readonly onSelect: () => void;
  readonly children: string;
}) {
  return (
    <Menu.Item
      onSelect={props.onSelect}
      className={`flex min-h-[38px] cursor-pointer items-center gap-2.5 rounded-[9px] px-2.5 py-1.5 outline-none data-[highlighted]:bg-sunken ${props.danger ? "text-danger" : ""}`}
    >
      <Icon name={props.icon} size={16} />
      <span className="flex flex-col gap-px">
        {props.children}
        {props.hint && <span className="text-[11.5px] text-muted">{props.hint}</span>}
      </span>
    </Menu.Item>
  );
}
