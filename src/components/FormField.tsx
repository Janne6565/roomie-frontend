import { type InputHTMLAttributes, type ReactNode, useId } from "react";
import { cn } from "@/lib/utils";

interface FormFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  readonly label: string;
  /** Right-aligned next to the label, e.g. a "Forgot?" link. */
  readonly aside?: ReactNode;
  readonly error?: string | null;
  /** A unit shown inside the field; switches the value to DM Mono. */
  readonly unit?: string;
}

const box =
  "flex h-11 items-center rounded-xl border bg-surface transition-shadow focus-within:border-accent focus-within:shadow-[0_0_0_4px_var(--accent-soft)]";

export function FormField({ label, aside, error, unit, className, ...input }: FormFieldProps) {
  const id = useId();
  const errorId = `${id}-error`;
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <span
        className={cn("flex justify-between text-[13px] font-semibold", error ? "text-danger" : "text-ink2")}
      >
        <label htmlFor={id}>{label}</label>
        {aside}
      </span>
      <span
        className={cn(box, error ? "border-[1.5px] border-danger" : "border-line2", unit && "bg-surface2")}
      >
        <input
          id={id}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
          className={cn(
            "h-full min-w-0 flex-1 bg-transparent px-3.5 text-[15px] text-ink outline-none placeholder:text-muted",
            unit && "px-3 font-mono text-sm font-medium",
          )}
          {...input}
        />
        {unit && <span className="pr-3 font-mono text-[13px] text-muted">{unit}</span>}
      </span>
      {error && (
        <span id={errorId} className="text-xs text-danger">
          {error}
        </span>
      )}
    </div>
  );
}
