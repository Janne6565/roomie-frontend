import * as Dialog from "@radix-ui/react-dialog";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { IconButton } from "./Button";

interface ModalProps {
  readonly open: boolean;
  readonly onOpenChange: (open: boolean) => void;
  readonly title: string;
  readonly description?: string;
  readonly closeLabel: string;
  readonly children?: ReactNode;
  readonly footer?: ReactNode;
  readonly width?: number;
}

export function Modal({
  open,
  onOpenChange,
  title,
  description,
  closeLabel,
  children,
  footer,
  width = 560,
}: ModalProps) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-40 bg-overlay backdrop-blur-[2px]" />
        <Dialog.Content
          style={{ maxWidth: width }}
          className={cn(
            "fixed top-1/2 left-1/2 z-50 flex max-h-[calc(100vh-32px)] w-[calc(100vw-32px)] -translate-x-1/2 -translate-y-1/2 flex-col",
            "overflow-hidden rounded-[22px] bg-surface text-ink shadow-pop outline-none",
          )}
        >
          <div className="flex items-start justify-between gap-4 px-7 pt-6 pb-2">
            <div className="flex flex-col gap-1">
              <Dialog.Title className="m-0 text-[22px] font-bold tracking-[-0.01em]">{title}</Dialog.Title>
              {description ? (
                <Dialog.Description className="m-0 text-sm text-muted">{description}</Dialog.Description>
              ) : (
                <Dialog.Description className="sr-only">{title}</Dialog.Description>
              )}
            </div>
            <Dialog.Close asChild>
              <IconButton icon="x" label={closeLabel} />
            </Dialog.Close>
          </div>
          <div className="flex flex-col gap-5 overflow-y-auto px-7 py-4">{children}</div>
          {footer && <div className="flex justify-end gap-2.5 border-t border-line px-7 py-4">{footer}</div>}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
