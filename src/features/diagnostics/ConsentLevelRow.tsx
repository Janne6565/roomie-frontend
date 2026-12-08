import { cn } from "@/lib/utils";
import type { DiagnosticsLevel } from "@/local/diagnosticsConsent";

interface ConsentLevelRowProps {
  readonly level: DiagnosticsLevel;
  readonly title: string;
  readonly body: string;
  readonly selected: boolean;
  readonly onSelect: (level: DiagnosticsLevel) => void;
  readonly name: string;
  /** `inline` is the compact slip: title and hint share a line. `stacked` is the dialog. */
  readonly layout?: "inline" | "stacked";
}

/**
 * One of the three answers.
 *
 * Every row shares one fill, one border and one radius: the only thing that marks the chosen
 * row is the dot, so no level is visually recommended. A real radio underneath, so the group
 * is arrow-navigable and announced as one choice.
 */
export function ConsentLevelRow({
  level,
  title,
  body,
  selected,
  onSelect,
  name,
  layout = "stacked",
}: ConsentLevelRowProps) {
  const inline = layout === "inline";
  return (
    <label
      className={cn(
        "flex cursor-pointer items-start rounded-[11px] border bg-surface transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-accent",
        inline ? "gap-2.5 px-3 py-2.5" : "gap-3 p-3",
        selected ? "border-ink" : "border-line hover:bg-sunken",
      )}
    >
      <input
        type="radio"
        name={name}
        value={level}
        checked={selected}
        onChange={() => onSelect(level)}
        className="sr-only"
        data-testid={`consent-level-${level}`}
      />
      <span
        aria-hidden
        className={cn(
          "mt-0.5 flex size-[17px] flex-none items-center justify-center rounded-full border transition-colors",
          selected ? "border-ink" : "border-line2",
        )}
      >
        <span className={cn("size-[9px] rounded-full", selected && "bg-ink")} />
      </span>
      {inline ? (
        <span className="flex min-w-0 flex-wrap items-baseline gap-x-2">
          <span className="text-[13px] font-semibold">{title}</span>
          <span className="text-xs leading-normal text-muted">{body}</span>
        </span>
      ) : (
        <span className="min-w-0">
          <span className="block text-[13.5px] font-semibold">{title}</span>
          <span className="mt-0.5 block text-xs leading-normal text-pretty text-muted">{body}</span>
        </span>
      )}
    </label>
  );
}
