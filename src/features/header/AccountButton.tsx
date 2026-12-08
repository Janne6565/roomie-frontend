import * as Menu from "@radix-ui/react-dropdown-menu";
import { useTranslation } from "react-i18next";
import { Icon } from "@/components/Icon";
import { initials } from "@/lib/token";
import { cn } from "@/lib/utils";
import { useAccountLogic } from "./useAccountLogic";

/** Sync state and avatar in one button; opens the account menu. */
export function AccountButton({ compact = false }: { readonly compact?: boolean }) {
  const { t } = useTranslation();
  const a = useAccountLogic();
  const label = a.signedIn ? t(a.statusKey) : t("account.local");
  return (
    <Menu.Root>
      <Menu.Trigger asChild>
        <button
          type="button"
          aria-label={t("account.menu", { name: a.name ?? label })}
          className={cn(
            "flex h-10 items-center gap-2.5 rounded-xl text-[13px] font-medium text-ink2",
            compact ? "px-0" : "border border-line bg-surface pr-1.5 pl-3",
          )}
        >
          {!compact && (
            <>
              <Icon
                name={a.statusIcon}
                size={16}
                className={cn(a.statusIcon === "refresh" && "animate-spin", a.signedIn && "text-accent-ink")}
              />
              {label}
            </>
          )}
          <span className="flex size-7 items-center justify-center rounded-[9px] bg-accent-soft text-xs font-bold text-accent-ink">
            {a.name ? initials(a.name) : <Icon name="user" size={15} />}
          </span>
        </button>
      </Menu.Trigger>
      <Menu.Portal>
        <Menu.Content
          align="end"
          sideOffset={8}
          className="z-50 min-w-[240px] rounded-[14px] border border-line bg-surface p-1.5 text-[13px] text-ink shadow-pop"
        >
          {a.signedIn ? (
            <>
              <div className="px-2.5 py-2">
                <div className="text-xs text-muted">{t("account.signedInAs")}</div>
                <div className="truncate font-semibold">{a.email}</div>
              </div>
              <Menu.Separator className="my-1 h-px bg-line" />
              <Item icon="exit" onSelect={a.signOut}>
                {t("account.signOut")}
              </Item>
              <Item icon="lock" onSelect={a.signOutEverywhere}>
                {t("account.signOutEverywhere")}
              </Item>
            </>
          ) : (
            <Item icon="cloud" onSelect={a.signIn}>
              {t("account.signIn")}
            </Item>
          )}
          <Menu.Separator className="my-1 h-px bg-line" />
          <Item icon="shield" onSelect={a.openDiagnostics}>
            {t("account.diagnostics")}
          </Item>
        </Menu.Content>
      </Menu.Portal>
    </Menu.Root>
  );
}

function Item({
  icon,
  onSelect,
  children,
}: {
  readonly icon: "exit" | "lock" | "cloud" | "shield";
  readonly onSelect: () => void;
  readonly children: string;
}) {
  return (
    <Menu.Item
      onSelect={onSelect}
      className="flex h-9 cursor-pointer items-center gap-2.5 rounded-[9px] px-2.5 outline-none data-[highlighted]:bg-sunken"
    >
      <Icon name={icon} size={16} className="text-muted" />
      {children}
    </Menu.Item>
  );
}
