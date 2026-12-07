import { cn } from "@/lib/utils";
import { Icon, type IconName } from "./Icon";

export interface SegmentOption<T extends string> {
  readonly value: T;
  readonly label: string;
  readonly icon?: IconName;
}

interface SegmentedProps<T extends string> {
  readonly options: readonly SegmentOption<T>[];
  readonly value: T;
  readonly onChange: (value: T) => void;
  readonly label: string;
  readonly mono?: boolean;
  readonly size?: "sm" | "md";
  readonly className?: string;
}

/** Radio group drawn as the design's sunken pill with a raised current segment. */
export function Segmented<T extends string>({
  options,
  value,
  onChange,
  label,
  mono,
  size = "md",
  className,
}: SegmentedProps<T>) {
  return (
    <div
      role="radiogroup"
      aria-label={label}
      className={cn("flex rounded-[11px] bg-sunken p-[3px]", className)}
    >
      {options.map((option) => {
        const on = option.value === value;
        return (
          // biome-ignore lint/a11y/useSemanticElements: a styled segment, keyboard-operable like the design's
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={on}
            onClick={() => onChange(option.value)}
            className={cn(
              "flex flex-1 items-center justify-center gap-1.5 rounded-lg px-3 font-semibold whitespace-nowrap transition-colors",
              size === "sm" ? "h-7 text-xs" : "h-[30px] text-[13px]",
              mono && "font-mono font-medium",
              on ? "bg-surface text-ink shadow-card" : "text-muted hover:text-ink2",
            )}
          >
            {option.icon && <Icon name={option.icon} size={15} />}
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
