import { useTranslation } from "react-i18next";
import { COUNTED_SHARES } from "@/domain/types";
import { cn } from "@/lib/utils";

const percent = (share: number) => `${Math.round(share * 100)} %`;

/** How much of a room counts towards the living area: full rooms, balconies, low attic spaces. */
export function CountedSharePicker({
  value,
  onChange,
  compact,
  label,
}: {
  readonly value: number;
  readonly onChange: (share: number) => void;
  /** A small select for lists instead of the button row. */
  readonly compact?: boolean;
  readonly label: string;
}) {
  const { t } = useTranslation();
  if (compact) {
    return (
      <select
        aria-label={label}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className={cn(
          "h-7 rounded-lg border border-line2 bg-surface px-1.5 font-mono text-xs",
          value < 1 ? "text-accent-ink" : "text-muted",
        )}
      >
        {COUNTED_SHARES.map((share) => (
          <option key={share} value={share}>
            {percent(share)}
          </option>
        ))}
      </select>
    );
  }
  return (
    <fieldset className="m-0 grid grid-cols-4 gap-1.5 border-0 p-0">
      <legend className="sr-only">{label}</legend>
      {COUNTED_SHARES.map((share) => (
        <button
          key={share}
          type="button"
          aria-pressed={value === share}
          onClick={() => onChange(share)}
          className={cn(
            "flex flex-col items-center gap-0.5 rounded-xl px-1 py-2 text-[11px]",
            value === share ? "bg-accent-soft font-semibold text-accent-ink" : "text-ink2 hover:bg-sunken",
          )}
        >
          <span className="font-mono text-[13px]">{percent(share)}</span>
          {t(`layout.room.share.${shareKey(share)}`)}
        </button>
      ))}
    </fieldset>
  );
}

function shareKey(share: number): "full" | "half" | "quarter" | "none" {
  if (share >= 1) return "full";
  if (share >= 0.5) return "half";
  if (share > 0) return "quarter";
  return "none";
}
