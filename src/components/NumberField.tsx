import { useEffect, useId, useState } from "react";
import { cn } from "@/lib/utils";

interface NumberFieldProps {
  readonly label: string;
  /** In the unit shown. */
  readonly value: number;
  readonly unit: string;
  readonly onCommit: (value: number) => void;
  readonly min?: number;
  readonly max?: number;
  readonly decimals?: number;
  readonly disabled?: boolean;
  readonly compact?: boolean;
  readonly className?: string;
}

/**
 * A measurement input: free typing, committed on Enter or blur, reverted when not a number or out
 * of range. Accepts a comma as decimal separator, since half the users type "3,80".
 */
export function NumberField({
  label,
  value,
  unit,
  onCommit,
  min,
  max,
  decimals = 2,
  disabled,
  compact,
  className,
}: NumberFieldProps) {
  const id = useId();
  const shown = value.toFixed(decimals);
  const [draft, setDraft] = useState(shown);
  useEffect(() => setDraft(shown), [shown]);

  const commit = () => {
    const parsed = Number(draft.replace(",", ".").trim());
    const ok =
      Number.isFinite(parsed) && (min === undefined || parsed >= min) && (max === undefined || parsed <= max);
    if (ok && parsed.toFixed(decimals) !== shown) onCommit(parsed);
    else setDraft(shown);
  };

  return (
    <div className={cn("flex min-w-0 flex-col gap-1", className)}>
      <label htmlFor={id} className="text-xs font-semibold text-muted">
        {label}
      </label>
      <span
        className={cn(
          "flex items-center rounded-[10px] border border-line2 bg-surface2 focus-within:border-accent focus-within:shadow-[0_0_0_3px_var(--accent-soft)]",
          compact ? "h-9" : "h-10",
          disabled && "opacity-50",
        )}
      >
        <input
          id={id}
          inputMode="decimal"
          disabled={disabled}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onBlur={commit}
          onKeyDown={(e) => {
            if (e.key === "Enter") (e.target as HTMLInputElement).blur();
            if (e.key === "Escape") setDraft(shown);
            e.stopPropagation();
          }}
          className="h-full w-full min-w-0 bg-transparent px-2.5 font-mono text-sm font-medium text-ink outline-none"
        />
        <span className="pr-2.5 font-mono text-xs text-muted">{unit}</span>
      </span>
    </div>
  );
}
