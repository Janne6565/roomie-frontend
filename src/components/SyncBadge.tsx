import { cn } from "@/lib/utils";
import { Icon } from "./Icon";

export type SyncBadgeState = "synced" | "local" | "syncing" | "paused" | "shared";

const styles: Record<SyncBadgeState, string> = {
  synced: "bg-accent-soft text-accent-ink",
  local: "border border-line2 bg-surface text-ink2",
  syncing: "border border-line2 bg-surface text-muted",
  paused: "bg-danger-soft text-danger",
  shared: "bg-accent-soft text-accent-ink",
};

const icons = {
  synced: "cloudCheck",
  local: "device",
  syncing: "refresh",
  paused: "cloudOff",
  shared: "users",
} as const;

export function SyncBadge({
  state,
  label,
  className,
}: {
  readonly state: SyncBadgeState;
  readonly label: string;
  readonly className?: string;
}) {
  return (
    <span
      className={cn(
        "flex h-[26px] items-center gap-1.5 rounded-full px-2.5 text-xs font-semibold",
        styles[state],
        className,
      )}
    >
      <Icon
        name={icons[state]}
        size={14}
        strokeWidth={2}
        className={state === "syncing" ? "animate-spin" : undefined}
      />
      {label}
    </span>
  );
}
