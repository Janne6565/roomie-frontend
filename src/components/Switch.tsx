import { cn } from "@/lib/utils";

interface SwitchProps {
  readonly checked: boolean;
  readonly onChange: (checked: boolean) => void;
  readonly label: string;
  readonly hint?: string;
  readonly className?: string;
}

/** A labelled toggle row: text on the left, the design's 40×24 switch on the right. */
export function Switch({ checked, onChange, label, hint, className }: SwitchProps) {
  return (
    <label
      className={cn(
        "flex cursor-pointer items-center justify-between gap-3 text-[13px] text-ink2",
        className,
      )}
    >
      <span className="flex flex-col">
        <span className="font-medium text-ink">{label}</span>
        {hint && <span className="text-xs text-muted">{hint}</span>}
      </span>
      <input
        type="checkbox"
        role="switch"
        aria-checked={checked}
        className="peer sr-only"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
      />
      <span
        aria-hidden
        className={cn(
          "relative h-6 w-10 shrink-0 rounded-full transition-colors peer-focus-visible:outline-2 peer-focus-visible:outline-accent",
          checked ? "bg-accent" : "bg-line2",
        )}
      >
        <span
          className={cn(
            "absolute top-[3px] size-[18px] rounded-full bg-surface transition-[left]",
            checked ? "left-[19px]" : "left-[3px]",
          )}
        />
      </span>
    </label>
  );
}
