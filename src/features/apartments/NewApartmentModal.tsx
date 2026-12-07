import { useTranslation } from "react-i18next";
import { Button } from "@/components/Button";
import { FormField } from "@/components/FormField";
import { Icon, type IconName } from "@/components/Icon";
import { Modal } from "@/components/Modal";
import { Segmented } from "@/components/Segmented";
import { cn } from "@/lib/utils";
import { APARTMENT_ICONS, type StartFrom } from "./lib";
import { RoomHeightStepper } from "./RoomHeightStepper";
import { useNewApartmentLogic } from "./useNewApartmentLogic";

interface NewApartmentModalProps {
  readonly open: boolean;
  readonly initialStart: StartFrom;
  readonly onOpenChange: (open: boolean) => void;
}

const STARTS: readonly {
  value: StartFrom;
  icon: IconName;
  title: "blank" | "image" | "area";
  body: "blankHint" | "imageHint" | "areaHint";
}[] = [
  { value: "blank", icon: "wall", title: "blank", body: "blankHint" },
  { value: "image", icon: "image", title: "image", body: "imageHint" },
  { value: "area", icon: "area", title: "area", body: "areaHint" },
];

export function NewApartmentModal({ open, initialStart, onOpenChange }: NewApartmentModalProps) {
  const { t } = useTranslation();
  const m = useNewApartmentLogic(open, initialStart, () => onOpenChange(false));
  return (
    <Modal
      open={open}
      onOpenChange={onOpenChange}
      title={t("newApartment.title")}
      closeLabel={t("common.close")}
      footer={
        <>
          <Button variant="secondary" onClick={() => onOpenChange(false)}>
            {t("common.cancel")}
          </Button>
          <Button action="apartment.create" onClick={m.create} loading={m.pending} disabled={!m.canSubmit}>
            {t("newApartment.create")}
          </Button>
        </>
      }
    >
      <form onSubmit={m.submit} className="contents">
        <FormField
          label={t("newApartment.name")}
          placeholder={t("newApartment.namePlaceholder")}
          value={m.name}
          onChange={(e) => m.setName(e.target.value)}
          autoFocus
        />
      </form>
      <fieldset className="m-0 flex flex-col gap-2 border-0 p-0">
        <legend className="mb-2 p-0 text-[13px] font-semibold text-ink2">{t("newApartment.icon")}</legend>
        <div className="grid grid-cols-10 gap-1.5 max-sm:grid-cols-5">
          {APARTMENT_ICONS.map((icon) => (
            <button
              key={icon}
              type="button"
              aria-label={t(`newApartment.icons.${icon}`)}
              aria-pressed={m.icon === icon}
              onClick={() => m.setIcon(icon)}
              className={cn(
                "flex aspect-square items-center justify-center rounded-xl",
                m.icon === icon
                  ? "border-[1.5px] border-accent bg-accent-soft text-accent-ink"
                  : "border border-line bg-surface text-ink2 hover:bg-surface2",
              )}
            >
              <Icon name={icon} size={20} />
            </button>
          ))}
        </div>
      </fieldset>
      <div className="flex flex-wrap gap-4">
        <RoomHeightStepper value={m.roomHeight} onChange={m.setRoomHeight} />
        <div className="flex flex-[1_1_200px] flex-col gap-1.5 text-[13px] font-semibold text-ink2">
          {t("newApartment.saveTo")}
          <Segmented
            label={t("newApartment.saveTo")}
            value={m.saveTo}
            onChange={m.setSaveTo}
            className="h-[46px] rounded-xl [&>button]:h-full"
            options={[
              { value: "device", label: t("newApartment.device"), icon: "device" },
              { value: "sync", label: t("newApartment.sync"), icon: "cloud" },
            ]}
          />
          <span className="font-normal text-muted">
            {m.signedIn ? t("newApartment.syncHint") : t("newApartment.syncNeedsAccount")}
          </span>
        </div>
      </div>
      <fieldset className="m-0 border-0 p-0">
        <legend className="mb-2 p-0 text-[13px] font-semibold text-ink2">
          {t("newApartment.startFrom")}
        </legend>
        <div role="radiogroup" className="grid grid-cols-3 gap-2 max-sm:grid-cols-1">
          {STARTS.map((s) => (
            // biome-ignore lint/a11y/useSemanticElements: card-style radio from the design
            <button
              key={s.value}
              type="button"
              role="radio"
              aria-checked={m.start === s.value}
              onClick={() => m.setStart(s.value)}
              className={cn(
                "flex flex-col items-start gap-2 rounded-[14px] p-3.5 text-left text-ink",
                m.start === s.value
                  ? "border-[1.5px] border-accent bg-accent-soft"
                  : "border border-line bg-surface hover:bg-surface2",
              )}
            >
              <Icon
                name={s.icon}
                size={20}
                className={m.start === s.value ? "text-accent-ink" : "text-ink2"}
              />
              <span className="text-sm font-semibold">{t(`newApartment.${s.title}`)}</span>
              <span className="text-xs leading-[1.35] text-muted">{t(`newApartment.${s.body}`)}</span>
            </button>
          ))}
        </div>
      </fieldset>
    </Modal>
  );
}
