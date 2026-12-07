import { useTranslation } from "react-i18next";
import { Button } from "@/components/Button";
import { Modal } from "@/components/Modal";
import { Switch } from "@/components/Switch";
import { useLeaveLogic } from "./useLeaveLogic";

export function LeaveDialog() {
  const { t } = useTranslation();
  const l = useLeaveLogic();
  return (
    <Modal
      open={l.open}
      onOpenChange={(open) => !open && l.close()}
      width={460}
      closeLabel={t("common.close")}
      title={t("share.leaveTitle", { name: l.name })}
      description={t("share.leaveBody", { owner: l.owner })}
      footer={
        <>
          <Button variant="secondary" size="md" onClick={l.close}>
            {t("common.cancel")}
          </Button>
          <Button variant="danger" size="md" icon="logout" loading={l.leaving} onClick={l.leave}>
            {t("share.leaveButton")}
          </Button>
        </>
      }
    >
      <Switch
        checked={l.keepCopy}
        onChange={l.setKeepCopy}
        label={t("share.keepCopy")}
        hint={t("share.keepCopyHint", { owner: l.owner })}
      />
    </Modal>
  );
}
