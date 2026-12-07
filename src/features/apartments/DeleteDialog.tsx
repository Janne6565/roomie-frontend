import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/Button";
import { FormField } from "@/components/FormField";
import { Modal } from "@/components/Modal";
import type { LocalApartment } from "@/local/db";

/**
 * Plain confirm for an apartment only the user has; for one shared with others the name must be
 * typed, because it goes from their lists too.
 */
export function DeleteDialog({
  apartment,
  open,
  onOpenChange,
  names,
  onDelete,
}: {
  readonly apartment: LocalApartment;
  readonly open: boolean;
  readonly onOpenChange: (open: boolean) => void;
  /** First names of the other people with access; null when nobody else has it. */
  readonly names: readonly string[] | null;
  readonly onDelete: (apartment: LocalApartment) => Promise<void>;
}) {
  const { t } = useTranslation();
  const [deleting, setDeleting] = useState(false);
  const [typed, setTyped] = useState("");
  const shared = names !== null;
  const canDelete = !shared || typed.trim() === apartment.name.trim();
  const close = (next: boolean) => {
    onOpenChange(next);
    if (!next) setTyped("");
  };
  return (
    <Modal
      open={open}
      onOpenChange={close}
      width={460}
      closeLabel={t("common.close")}
      title={
        shared
          ? t("collab.deleteAllTitle", { name: apartment.name })
          : t("apartments.deleteTitle", { name: apartment.name })
      }
      description={
        shared
          ? t("collab.deleteAllBody", { names: names.join(", ") })
          : apartment.syncEnabled
            ? t("apartments.deleteBodySynced")
            : t("apartments.deleteBody")
      }
      footer={
        <>
          <Button variant="secondary" onClick={() => close(false)}>
            {t("common.cancel")}
          </Button>
          <Button
            action="apartment.delete"
            variant="danger"
            icon="trash"
            loading={deleting}
            disabled={!canDelete}
            onClick={async () => {
              setDeleting(true);
              await onDelete(apartment);
              setDeleting(false);
              close(false);
            }}
          >
            {shared ? t("collab.deleteForEveryone") : t("common.delete")}
          </Button>
        </>
      }
    >
      {shared && (
        <FormField
          label={t("collab.typeName")}
          value={typed}
          placeholder={apartment.name}
          onChange={(e) => setTyped(e.target.value)}
          autoComplete="off"
        />
      )}
    </Modal>
  );
}
