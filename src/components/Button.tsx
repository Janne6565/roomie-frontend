import type { ButtonHTMLAttributes, ReactNode } from "react";
import type { UserActionName } from "@/diagnostics/userActions";
import { cn } from "@/lib/utils";
import { Icon, type IconName } from "./Icon";

export type ButtonVariant = "primary" | "secondary" | "strong" | "ghost" | "danger";
export type ButtonSize = "sm" | "md" | "lg" | "xl";

const variants: Record<ButtonVariant, string> = {
  primary: "bg-accent text-on-accent",
  secondary: "border border-line2 bg-surface text-ink",
  strong: "bg-ink text-surface",
  ghost: "bg-transparent text-ink2 hover:bg-sunken",
  danger: "bg-danger-soft text-danger",
};

const sizes: Record<ButtonSize, string> = {
  sm: "h-8 rounded-[9px] px-3 text-xs",
  md: "h-10 rounded-[11px] px-4 text-[13px]",
  lg: "h-11 rounded-xl px-[18px] text-sm",
  xl: "h-[52px] rounded-[14px] px-[22px] text-base",
};

const iconSizes: Record<ButtonSize, number> = { sm: 14, md: 16, lg: 18, xl: 20 };

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  readonly variant?: ButtonVariant;
  readonly size?: ButtonSize;
  readonly loading?: boolean;
  readonly icon?: IconName;
  readonly trailing?: ReactNode;
  /**
   * Times a press of this button as a Faro user action, grouping the requests it sets off.
   * Only the name is sent, never the label or anything typed; see `diagnostics/userActions`.
   */
  readonly action?: UserActionName;
}

/** Disabled while `loading`; a spinning refresh glyph stands in for the icon so the width barely moves. */
export function Button({
  variant = "primary",
  size = "lg",
  loading = false,
  icon,
  trailing,
  action,
  disabled,
  className,
  children,
  type = "button",
  ...rest
}: ButtonProps) {
  const iconSize = iconSizes[size];
  return (
    <button
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      data-faro-user-action-name={action}
      className={cn(
        "inline-flex shrink-0 items-center justify-center gap-2 font-semibold whitespace-nowrap transition-[opacity,background-color] disabled:bg-sunken disabled:text-muted disabled:border-transparent",
        variants[variant],
        sizes[size],
        className,
      )}
      {...rest}
    >
      {loading ? (
        <Icon name="refresh" size={iconSize} className="animate-spin" />
      ) : (
        icon && <Icon name={icon} size={iconSize} />
      )}
      {children}
      {trailing}
    </button>
  );
}

interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  readonly icon: IconName;
  readonly label: string;
  readonly pressed?: boolean;
  readonly outlined?: boolean;
  readonly size?: number;
}

/** A square glyph button. The label is the accessible name; the glyph is decorative. */
export function IconButton({
  icon,
  label,
  pressed,
  outlined,
  size = 36,
  className,
  type = "button",
  ...rest
}: IconButtonProps) {
  return (
    <button
      type={type}
      aria-label={label}
      title={label}
      aria-pressed={pressed}
      style={{ width: size, height: size }}
      className={cn(
        "flex shrink-0 items-center justify-center rounded-[10px] text-ink2 transition-colors hover:bg-sunken disabled:text-line2 disabled:hover:bg-transparent",
        outlined && "border border-line bg-surface",
        pressed && "bg-accent-soft text-accent-ink hover:bg-accent-soft",
        className,
      )}
      {...rest}
    >
      <Icon name={icon} size={18} />
    </button>
  );
}
