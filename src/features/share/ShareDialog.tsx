import { useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import type { SharingDto } from "@/api/generated/model";
import { Icon } from "@/components/Icon";
import { Modal } from "@/components/Modal";
import { firstName } from "@/local/access";
import { InviteLinkSection } from "./InviteLinkSection";
import { MemberList } from "./MemberList";
import { ErrorGate, LoadingRows, LocalGate, OfflineNote, SignedOutGate } from "./ShareGates";
import { sharingKey, useShareDialogLogic } from "./useShareDialogLogic";

/** One dialog for owners and members, opened from the editor, the list and the invite page. */
export function ShareDialog() {
  const { t } = useTranslation();
  const qc = useQueryClient();
  const share = useShareDialogLogic();
  const { apartment, sharing, view } = share;
  const name = apartment?.name ?? "";
  const member = sharing ? sharing.role !== "OWNER" : !!apartment?.role && apartment.role !== "owner";
  const ownerName = firstName(apartment?.owner?.name ?? "");
  const lastKnown = qc.getQueryData<SharingDto>(sharingKey(apartment?.id ?? null));

  let title: string = member ? t("share.memberTitle", { name }) : t("share.title", { name });
  let description: string = member
    ? t(sharing?.role === "VIEWER" ? "share.memberLede_viewer" : "share.memberLede_editor", {
        owner: ownerName,
      })
    : t("share.lede");
  if (view === "signedOut") {
    title = t("share.signInTitle");
    description = t("share.signInLede");
  } else if (view === "local") description = t("share.localLede");
  else if (view === "syncing") description = t("share.syncingLede");

  return (
    <Modal
      open={share.open}
      onOpenChange={(open) => !open && share.close()}
      width={540}
      closeLabel={t("common.close")}
      title={title}
      description={description}
    >
      {view === "signedOut" && <SignedOutGate share={share} />}
      {(view === "local" || view === "syncing") && apartment && (
        <LocalGate share={share} apartment={apartment} />
      )}
      {view === "loading" && <LoadingRows />}
      {view === "error" && <ErrorGate share={share} />}
      {view === "offline" && (
        <>
          <OfflineNote />
          {lastKnown && <MemberList share={share} sharing={lastKnown} stale />}
        </>
      )}
      {view === "ready" && sharing && (
        <>
          {sharing.role === "OWNER" ? (
            <InviteLinkSection share={share} sharing={sharing} />
          ) : (
            <p className="m-0 rounded-xl bg-surface2 px-3.5 py-3 text-[13px] text-ink2">
              {t("share.memberNote", { owner: ownerName })}
            </p>
          )}
          <div className="h-px bg-line" />
          <MemberList share={share} sharing={sharing} />
          <p className="m-0 mb-2 flex gap-2.5 rounded-xl border border-line bg-surface2 px-3 py-2.5 text-[12.5px] leading-[1.45] text-ink2">
            <Icon name="image" size={16} className="mt-px shrink-0 text-muted" />
            {t("share.underlayNote")}
          </p>
        </>
      )}
    </Modal>
  );
}
