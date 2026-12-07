import * as Dialog from "@radix-ui/react-dialog";
import { useTranslation } from "react-i18next";
import { Avatar } from "@/components/Avatar";
import { Icon, type IconName } from "@/components/Icon";
import { cn } from "@/lib/utils";
import type { LocalApartment } from "@/local/db";
import { useLostAccessLogic } from "./useLostAccessLogic";

/** The owner removed this account or deleted the apartment while it was open. */
export function LostAccessDialog({ apartment }: { readonly apartment: LocalApartment }) {
  const { t } = useTranslation();
  const l = useLostAccessLogic(apartment);
  if (!l.lost) return null;
  const removed = l.lost.kind === "removed";
  return (
    <Dialog.Root open>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 top-14 z-40 bg-overlay" />
        <Dialog.Content
          role="alertdialog"
          onEscapeKeyDown={(e) => e.preventDefault()}
          onPointerDownOutside={(e) => e.preventDefault()}
          className="fixed top-[176px] left-1/2 z-50 flex w-[480px] max-w-[calc(100vw-32px)] -translate-x-1/2 flex-col gap-4 rounded-[20px] bg-surface p-[22px] text-ink shadow-pop outline-none"
        >
          <div className="flex items-start gap-3.5">
            {l.by ? <Avatar person={l.by} size={40} /> : <Icon name="warn" size={28} />}
            <span className="flex flex-col gap-[5px]">
              <Dialog.Title className="m-0 text-[19px] font-bold tracking-[-0.01em]">
                {removed
                  ? t("collab.removedTitle", { name: l.name, apartment: apartment.name })
                  : t("collab.deletedTitle", { name: l.name, apartment: apartment.name })}
              </Dialog.Title>
              <Dialog.Description className="m-0 text-[13.5px] leading-normal text-muted">
                {removed ? t("collab.removedBody") : t("collab.deletedBody")}
              </Dialog.Description>
            </span>
          </div>
          <div className="flex flex-col gap-2">
            <Choice
              primary
              icon="device"
              title={t("collab.keepCopy")}
              hint={t("collab.keepCopyHint", { name: l.copyName, owner: l.owner || l.name })}
              busy={l.keeping}
              onClick={l.keep}
            />
            <Choice
              icon="logout"
              title={t("collab.closeAndGo")}
              hint={t("collab.closeAndGoHint")}
              busy={l.closing}
              onClick={l.close}
            />
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

function Choice(props: {
  readonly icon: IconName;
  readonly title: string;
  readonly hint: string;
  readonly onClick: () => void;
  readonly busy: boolean;
  readonly primary?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={props.onClick}
      disabled={props.busy}
      className={cn(
        "flex items-center gap-3 rounded-[14px] px-3.5 py-3 text-left text-sm font-semibold text-ink disabled:opacity-60",
        props.primary
          ? "border-[1.5px] border-accent bg-accent-soft"
          : "border border-line2 bg-surface hover:bg-surface2",
      )}
    >
      <Icon
        name={props.busy ? "refresh" : props.icon}
        size={20}
        className={props.busy ? "animate-spin" : undefined}
      />
      <span className="flex flex-col gap-0.5">
        {props.title}
        <span className="text-[12.5px] font-normal text-ink2">{props.hint}</span>
      </span>
    </button>
  );
}
