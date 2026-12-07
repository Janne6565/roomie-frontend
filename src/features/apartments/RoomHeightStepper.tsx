import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Icon } from "@/components/Icon";
import { ROOM_HEIGHT_MAX, ROOM_HEIGHT_MIN, ROOM_HEIGHT_STEP } from "./lib";

const clamp = (v: number) =>
  Math.min(ROOM_HEIGHT_MAX, Math.max(ROOM_HEIGHT_MIN, Math.round(v / ROOM_HEIGHT_STEP) * ROOM_HEIGHT_STEP));

export function RoomHeightStepper({
  value,
  onChange,
}: {
  readonly value: number;
  readonly onChange: (value: number) => void;
}) {
  const { t } = useTranslation();
  const [draft, setDraft] = useState(value.toFixed(2));
  useEffect(() => setDraft(value.toFixed(2)), [value]);
  const commit = () => {
    const parsed = Number(draft.replace(",", "."));
    if (Number.isFinite(parsed)) onChange(clamp(parsed));
    else setDraft(value.toFixed(2));
  };
  const step = "flex h-full w-11 items-center justify-center bg-surface2 text-ink2 hover:bg-sunken";
  return (
    <label className="flex flex-[1_1_200px] flex-col gap-1.5 text-[13px] font-semibold text-ink2">
      {t("newApartment.roomHeight")}
      <span className="flex h-[46px] items-center overflow-hidden rounded-xl border border-line2">
        <button
          type="button"
          aria-label={t("newApartment.decrease")}
          className={`${step} border-r border-line`}
          onClick={() => onChange(clamp(value - ROOM_HEIGHT_STEP))}
        >
          <Icon name="minus" size={18} />
        </button>
        <input
          inputMode="decimal"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onBlur={commit}
          onKeyDown={(e) => e.key === "Enter" && commit()}
          className="h-full min-w-0 flex-1 bg-surface text-center font-mono text-base font-medium text-ink outline-none"
        />
        <span className="flex h-full items-center bg-surface pr-2.5 font-mono text-sm font-medium text-muted">
          m
        </span>
        <button
          type="button"
          aria-label={t("newApartment.increase")}
          className={`${step} border-l border-line`}
          onClick={() => onChange(clamp(value + ROOM_HEIGHT_STEP))}
        >
          <Icon name="plus" size={18} />
        </button>
      </span>
      <span className="font-normal text-muted">{t("newApartment.roomHeightHint")}</span>
    </label>
  );
}
