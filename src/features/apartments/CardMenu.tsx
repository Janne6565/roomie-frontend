import * as Menu from "@radix-ui/react-dropdown-menu";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Button, IconButton } from "@/components/Button";
import { Icon, type IconName } from "@/components/Icon";
import { Modal } from "@/components/Modal";
import type { LocalApartment } from "@/local/db";

interface CardMenuProps {
  readonly apartment: LocalApartment;
  readonly signedIn: boolean;
  readonly onDelete: (apartment: LocalApartment) => Promise<void>;
  readonly onToggleSync: (apartment: LocalApartment) => Promise<void>;
}

export function CardMenu({ apartment, signedIn, onDelete, onToggleSync }: CardMenuProps) {
  const { t } = useTranslation();
  const [confirming, setConfirming] = useState(false);
  const [deleting, setDeleting] = useState(false);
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
            className="z-50 min-w-[230px] rounded-[14px] border border-line bg-surface p-1.5 text-[13px] text-ink shadow-pop"
          >
            <Item
              icon={apartment.syncEnabled ? "device" : "cloud"}
              onSelect={() => void onToggleSync(apartment)}
            >
              {apartment.syncEnabled
                ? t("apartments.stopSync")
                : signedIn
                  ? t("apartments.startSync")
                  : t("account.signIn")}
            </Item>
            <Item icon="trash" danger onSelect={() => setConfirming(true)}>
              {t("common.delete")}
            </Item>
          </Menu.Content>
        </Menu.Portal>
      </Menu.Root>
      <Modal
        open={confirming}
        onOpenChange={setConfirming}
        width={440}
        closeLabel={t("common.close")}
        title={t("apartments.deleteTitle", { name: apartment.name })}
        description={apartment.syncEnabled ? t("apartments.deleteBodySynced") : t("apartments.deleteBody")}
        footer={
          <>
            <Button variant="secondary" onClick={() => setConfirming(false)}>
              {t("common.cancel")}
            </Button>
            <Button
              variant="danger"
              icon="trash"
              loading={deleting}
              onClick={async () => {
                setDeleting(true);
                await onDelete(apartment);
                setDeleting(false);
                setConfirming(false);
              }}
            >
              {t("common.delete")}
            </Button>
          </>
        }
      >
        {null}
      </Modal>
    </>
  );
}

function Item({
  icon,
  danger,
  onSelect,
  children,
}: {
  readonly icon: IconName;
  readonly danger?: boolean;
  readonly onSelect: () => void;
  readonly children: string;
}) {
  return (
    <Menu.Item
      onSelect={onSelect}
      className={`flex h-9 cursor-pointer items-center gap-2.5 rounded-[9px] px-2.5 outline-none data-[highlighted]:bg-sunken ${danger ? "text-danger" : ""}`}
    >
      <Icon name={icon} size={16} />
      {children}
    </Menu.Item>
  );
}
