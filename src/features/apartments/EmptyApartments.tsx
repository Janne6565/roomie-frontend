import { useTranslation } from "react-i18next";
import { Button } from "@/components/Button";
import { Icon } from "@/components/Icon";
import type { StartFrom } from "./lib";

export function EmptyApartments({ onNew }: { readonly onNew: (start: StartFrom) => void }) {
  const { t } = useTranslation();
  return (
    <div className="flex flex-col items-center gap-4 rounded-[22px] bg-surface px-6 py-16 text-center shadow-card">
      <span className="flex size-16 items-center justify-center rounded-[18px] bg-accent-soft text-accent-ink">
        <Icon name="house" size={30} />
      </span>
      <h2 className="m-0 text-[22px] font-bold">{t("apartments.emptyTitle")}</h2>
      <p className="m-0 max-w-[440px] text-sm leading-normal text-muted">{t("apartments.emptyBody")}</p>
      <div className="flex flex-wrap justify-center gap-2.5">
        <Button icon="plus" onClick={() => onNew("blank")}>
          {t("apartments.newApartment")}
        </Button>
        <Button variant="secondary" icon="image" onClick={() => onNew("image")}>
          {t("apartments.importImage")}
        </Button>
      </div>
    </div>
  );
}
