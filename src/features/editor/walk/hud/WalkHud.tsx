import { useTranslation } from "react-i18next";
import { Icon } from "@/components/Icon";
import { Slider } from "@/components/Slider";
import type { Item, ItemCredit } from "@/domain/types";
import { cn } from "@/lib/utils";
import { EYE } from "../player";

const panel = "rounded-2xl bg-hud shadow-card backdrop-blur-md";
const kbd =
  "flex h-[26px] items-center justify-center rounded-[7px] border border-line2 bg-surface font-mono text-[11px] font-semibold text-ink";

export function RoomTag({ name, ceiling }: { readonly name: string; readonly ceiling: number }) {
  const { t } = useTranslation();
  return (
    <div
      className={cn(panel, "absolute top-[18px] left-5 flex flex-col gap-0.5 rounded-[14px] px-3.5 py-2.5")}
    >
      <span className="text-sm font-bold">{name}</span>
      <span className="font-mono text-xs text-muted">
        {t("walk.eye", { eye: EYE.toFixed(2), ceiling: ceiling.toFixed(2) })}
      </span>
    </div>
  );
}

export function ControlsHelp() {
  const { t } = useTranslation();
  return (
    <div
      className={cn(
        panel,
        "absolute bottom-5 left-5 flex items-center gap-[18px] px-4 py-3.5 text-xs text-ink2 max-lg:hidden",
      )}
    >
      <div className="flex flex-col items-center gap-1">
        <span className="grid grid-cols-[repeat(3,26px)] gap-[3px]">
          <span />
          <kbd className={kbd}>W</kbd>
          <span />
          <kbd className={kbd}>A</kbd>
          <kbd className={kbd}>S</kbd>
          <kbd className={kbd}>D</kbd>
        </span>
        {t("walk.move")}
      </div>
      <div className="w-px self-stretch bg-line" />
      <div className="flex flex-col items-center gap-1">
        <span className="flex h-10 w-14 items-center justify-center rounded-[9px] border-[1.5px] border-line2 bg-surface text-ink2">
          <Icon name="hand" size={20} />
        </span>
        {t("walk.look")}
      </div>
      <div className="w-px self-stretch bg-line" />
      <div className="flex flex-col gap-1.5">
        <span>
          <kbd className="rounded-md border border-line2 bg-surface px-1.5 py-0.5 font-mono text-[11px] font-semibold text-ink">
            Shift
          </kbd>{" "}
          {t("walk.faster")}
        </span>
        <span>
          <kbd className="rounded-md border border-line2 bg-surface px-1.5 py-0.5 font-mono text-[11px] font-semibold text-ink">
            Esc
          </kbd>{" "}
          {t("walk.back")}
        </span>
      </div>
    </div>
  );
}

export function DaylightControl({
  hour,
  onChange,
}: {
  readonly hour: number;
  readonly onChange: (hour: number) => void;
}) {
  const { t } = useTranslation();
  const label = `${String(Math.floor(hour)).padStart(2, "0")}:${hour % 1 ? "30" : "00"}`;
  return (
    <div
      className={cn(
        panel,
        "absolute bottom-5 left-1/2 flex -translate-x-1/2 items-center gap-2.5 rounded-full px-3.5 py-2 text-xs whitespace-nowrap text-ink2 max-lg:bottom-auto max-lg:top-[84px]",
      )}
    >
      <Icon name="sun" size={16} />
      {t("walk.daylight")}
      <Slider
        label={t("walk.daylight")}
        min={6}
        max={21}
        step={0.5}
        value={hour}
        onChange={onChange}
        className="w-[120px]"
      />
      <span className="font-mono">{label}</span>
    </div>
  );
}

export function ViewSwitch({
  view,
  onView,
  onExit,
}: {
  readonly view: "firstperson" | "dollhouse";
  readonly onView: (v: "firstperson" | "dollhouse") => void;
  readonly onExit: () => void;
}) {
  const { t } = useTranslation();
  const options = [
    { id: "firstperson" as const, icon: "person" as const, label: t("walk.firstPerson") },
    { id: "dollhouse" as const, icon: "cube" as const, label: t("walk.dollhouse") },
  ];
  return (
    <div className="absolute top-[18px] right-5 flex items-center gap-2">
      <div
        role="radiogroup"
        aria-label={t("walk.view")}
        className="flex rounded-[13px] bg-hud p-1 shadow-card backdrop-blur-md"
      >
        {options.map((o) => (
          // biome-ignore lint/a11y/useSemanticElements: segmented buttons styled as the design's view switch
          <button
            key={o.id}
            type="button"
            role="radio"
            aria-checked={view === o.id}
            onClick={() => onView(o.id)}
            className={cn(
              "flex h-[34px] items-center gap-1.5 rounded-[10px] px-3 text-[13px] font-semibold",
              view === o.id ? "bg-surface text-ink shadow-card" : "text-muted",
            )}
          >
            <Icon name={o.icon} size={16} />
            <span className="max-md:hidden">{o.label}</span>
          </button>
        ))}
      </div>
      <button
        type="button"
        onClick={onExit}
        className="flex h-[42px] items-center gap-2 rounded-[13px] bg-ink px-3.5 text-[13px] font-semibold text-surface shadow-card"
      >
        <Icon name="exit" size={16} />
        {t("walk.exit")}
        <span className="font-mono text-[11px] font-normal opacity-70">Esc</span>
      </button>
    </div>
  );
}

export function DollhouseBar({
  rooms,
  onRoom,
  onReset,
}: {
  readonly rooms: readonly { key: string; name: string }[];
  readonly onRoom: (key: string) => void;
  readonly onReset: () => void;
}) {
  const { t } = useTranslation();
  return (
    <>
      <div
        className={cn(panel, "absolute top-[18px] left-5 flex flex-col gap-0.5 rounded-[14px] px-3.5 py-2.5")}
      >
        <span className="text-sm font-bold">{t("walk.dollhouse")}</span>
        <span className="text-xs text-muted">{t("walk.dollhouseHint")}</span>
      </div>
      {rooms.length > 0 && (
        <div
          className={cn(
            panel,
            "absolute bottom-5 left-1/2 flex max-w-[calc(100%-140px)] -translate-x-1/2 gap-1.5 overflow-x-auto rounded-[14px] p-1.5",
          )}
        >
          {rooms.map((r) => (
            <button
              key={r.key}
              type="button"
              onClick={() => onRoom(r.key)}
              className="h-[34px] flex-none rounded-[10px] px-3 text-[13px] font-semibold whitespace-nowrap text-ink2 hover:bg-accent-soft hover:text-accent-ink"
            >
              {r.name}
            </button>
          ))}
        </div>
      )}
      <div className="absolute right-5 bottom-5 flex flex-col gap-1.5">
        <button
          type="button"
          aria-label={t("walk.resetView")}
          title={t("walk.resetView")}
          onClick={onReset}
          className="flex size-11 items-center justify-center rounded-xl bg-hud text-ink2 shadow-card"
        >
          <Icon name="compass" size={20} />
        </button>
      </div>
    </>
  );
}

/**
 * Creators of the downloaded models in view, as their licences ask: each Poly Pizza model with
 * its creator, licence and a link. Hidden when the plan has none.
 */
export function ModelCredits({ items }: { readonly items: readonly Item[] }) {
  const { t } = useTranslation();
  const byUrl = new Map<string, { name: string; credit: ItemCredit }>();
  for (const item of items) {
    if (item.credit) byUrl.set(item.credit.url, { name: item.name, credit: item.credit });
  }
  const credits = [...byUrl.values()];
  if (credits.length === 0) return null;
  return (
    <details
      className={cn(
        panel,
        "absolute top-[72px] right-5 max-w-[300px] px-3 py-2 text-[11px] leading-normal text-ink2 max-lg:hidden",
      )}
    >
      <summary className="cursor-pointer font-semibold">
        {t("walk.credits", { count: credits.length })}
      </summary>
      <ul className="m-0 mt-1.5 flex list-none flex-col gap-1 p-0">
        {credits.map(({ name, credit }) => (
          <li key={credit.url}>
            <a href={credit.url} target="_blank" rel="noreferrer" className="underline">
              {name}
            </a>{" "}
            {t("catalogue.polyBy", { creator: credit.creator })} · {credit.licence}
          </li>
        ))}
      </ul>
      <p className="m-0 mt-1.5 text-muted">
        {t("catalogue.polyCredit")}{" "}
        <a href="https://poly.pizza" target="_blank" rel="noreferrer" className="underline">
          poly.pizza
        </a>
      </p>
    </details>
  );
}
