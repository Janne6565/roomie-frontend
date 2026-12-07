import { useTranslation } from "react-i18next";
import { IconButton } from "@/components/Button";
import { Icon, type IconName } from "@/components/Icon";
import type { Toast, ToastKind } from "@/store/uiSlice";
import { useToastsLogic } from "./useToastsLogic";

const icons: Record<ToastKind, IconName> = {
  success: "check",
  error: "warn",
  info: "info",
  offline: "wifiOff",
};

export function Toasts() {
  const { toasts, dismiss, act } = useToastsLogic();
  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed bottom-16 left-1/2 z-50 flex -translate-x-1/2 flex-col items-center gap-2"
    >
      {toasts.map((toast) => (
        <ToastCard
          key={toast.id}
          toast={toast}
          onDismiss={() => dismiss(toast.id)}
          onAction={() => act(toast)}
        />
      ))}
    </div>
  );
}

function ToastCard({
  toast,
  onDismiss,
  onAction,
}: {
  readonly toast: Toast;
  readonly onDismiss: () => void;
  readonly onAction: () => void;
}) {
  const { t } = useTranslation();
  const body = toast.kind === "offline" ? t("toast.offlineBody") : null;
  return (
    <div className="pointer-events-auto flex max-w-[min(560px,calc(100vw-32px))] items-center gap-3 rounded-[14px] bg-ink py-2.5 pr-2 pl-4 text-surface shadow-pop">
      <Icon
        name={icons[toast.kind]}
        size={18}
        className={toast.kind === "error" ? "text-danger" : undefined}
      />
      <span className="flex flex-col text-[13px]">
        <span className="font-semibold">
          {t(`toast.${toast.message}` as "toast.offline", toast.values ?? {})}
        </span>
        {body && <span className="opacity-75">{body}</span>}
      </span>
      {toast.action && (
        <button
          type="button"
          onClick={onAction}
          className="h-8 rounded-[9px] px-3 text-[13px] font-semibold text-accent-soft hover:bg-white/10"
        >
          {toast.action === "retry"
            ? t("common.retry")
            : toast.action === "open"
              ? t("share.openCopy")
              : t("common.undo")}
        </button>
      )}
      <IconButton
        icon="x"
        label={t("common.close")}
        size={30}
        className="text-surface opacity-70 hover:bg-white/10"
        onClick={onDismiss}
      />
    </div>
  );
}
