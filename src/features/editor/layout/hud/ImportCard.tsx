import { useTranslation } from "react-i18next";
import { Button } from "@/components/Button";
import { Icon } from "@/components/Icon";
import { useLayoutUi } from "../layoutUi";

export function ImportCard() {
  const { t } = useTranslation();
  const ui = useLayoutUi();
  return (
    <div className="pointer-events-none absolute inset-0 flex items-center justify-center p-6">
      <div className="pointer-events-auto flex max-w-[420px] flex-col items-center gap-3.5 rounded-[22px] border-[1.5px] border-dashed border-line2 bg-surface/90 px-8 py-9 text-center shadow-card">
        <span className="flex size-14 items-center justify-center rounded-2xl bg-accent-soft text-accent-ink">
          <Icon name="upload" size={26} />
        </span>
        <h2 className="m-0 text-lg font-bold">{t("layout.import.title")}</h2>
        <p className="m-0 text-[13px] leading-normal text-muted">{t("layout.import.body")}</p>
        <Button icon="image" onClick={ui.pickImage}>
          {t("layout.import.choose")}
        </Button>
        <span className="text-xs text-muted">{t("layout.import.private")}</span>
      </div>
    </div>
  );
}
