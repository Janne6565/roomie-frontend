import * as Menu from "@radix-ui/react-dropdown-menu";
import { useTranslation } from "react-i18next";
import { Icon } from "@/components/Icon";
import { cn } from "@/lib/utils";
import type { JoinRole } from "./lib";

const ROLES: readonly JoinRole[] = ["EDITOR", "VIEWER"];

/** The design's small select: current value and a chevron, opening a menu with a hint per role. */
export function RoleMenu({
  value,
  label,
  onChange,
}: {
  readonly value: JoinRole;
  readonly label: string;
  readonly onChange: (role: JoinRole) => void;
}) {
  const { t } = useTranslation();
  return (
    <Menu.Root>
      <Menu.Trigger asChild>
        <SelectButton label={label}>
          {value === "EDITOR" ? t("share.canEdit") : t("share.canView")}
        </SelectButton>
      </Menu.Trigger>
      <Menu.Portal>
        <Menu.Content
          align="end"
          sideOffset={6}
          className="z-[60] w-[240px] rounded-[14px] border border-line bg-surface p-1.5 text-ink shadow-pop"
        >
          {ROLES.map((role) => (
            <Menu.Item
              key={role}
              onSelect={() => onChange(role)}
              className="flex cursor-pointer items-start gap-2.5 rounded-[9px] px-2.5 py-2 outline-none data-[highlighted]:bg-sunken"
            >
              <span className="flex w-4 justify-center pt-0.5 text-accent-ink">
                {role === value && <Icon name="check" size={15} />}
              </span>
              <span className="flex flex-col gap-0.5">
                <span className="text-[13.5px] font-semibold">
                  {role === "EDITOR" ? t("share.canEdit") : t("share.canView")}
                </span>
                <span className="text-xs text-muted">
                  {role === "EDITOR" ? t("share.canEditHint") : t("share.canViewHint")}
                </span>
              </span>
            </Menu.Item>
          ))}
        </Menu.Content>
      </Menu.Portal>
    </Menu.Root>
  );
}

/** Expiry select: "Expires in 7 days" or "Never expires". */
export function ExpiryMenu({
  expires,
  label,
  current,
  onChange,
}: {
  readonly expires: boolean;
  readonly label: string;
  readonly current: string;
  readonly onChange: (expires: boolean) => void;
}) {
  const { t } = useTranslation();
  return (
    <Menu.Root>
      <Menu.Trigger asChild>
        <SelectButton label={label}>{current}</SelectButton>
      </Menu.Trigger>
      <Menu.Portal>
        <Menu.Content
          align="start"
          sideOffset={6}
          className="z-[60] w-[200px] rounded-[14px] border border-line bg-surface p-1.5 text-[13px] text-ink shadow-pop"
        >
          {[true, false].map((option) => (
            <Menu.Item
              key={String(option)}
              onSelect={() => onChange(option)}
              className="flex h-9 cursor-pointer items-center gap-2.5 rounded-[9px] px-2.5 outline-none data-[highlighted]:bg-sunken"
            >
              <span className="flex w-4 justify-center text-accent-ink">
                {option === expires && <Icon name="check" size={15} />}
              </span>
              {option ? t("share.expiresSoon") : t("share.neverExpires")}
            </Menu.Item>
          ))}
        </Menu.Content>
      </Menu.Portal>
    </Menu.Root>
  );
}

function SelectButton({
  label,
  children,
  className,
  ...rest
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { readonly label: string }) {
  return (
    <button
      type="button"
      aria-label={label}
      className={cn(
        "flex h-[30px] items-center justify-between gap-1.5 rounded-[9px] border border-line2 bg-surface pr-2 pl-2.5 text-[12.5px] font-medium whitespace-nowrap text-ink hover:bg-surface2",
        className,
      )}
      {...rest}
    >
      {children}
      <Icon name="chevDown" size={14} className="text-muted" />
    </button>
  );
}
