import { useTranslation } from "react-i18next";
import { Button } from "@/components/Button";
import { Icon } from "@/components/Icon";
import { layoutToolChosen } from "@/store/editorSlice";
import { useAppDispatch } from "@/store/hooks";
import { useLayoutUi } from "../layoutUi";

export function EmptyCanvas() {
  const { t } = useTranslation();
  const dispatch = useAppDispatch();
  const ui = useLayoutUi();
  return (
    <div className="pointer-events-none absolute inset-0 flex items-center justify-center p-6">
      <div className="pointer-events-auto flex max-w-[440px] flex-col items-center gap-3.5 text-center">
        <span className="flex size-14 items-center justify-center rounded-2xl bg-accent-soft text-accent-ink">
          <Icon name="wall" size={26} />
        </span>
        <h2 className="m-0 text-xl font-bold">{t("layout.empty.title")}</h2>
        <p className="m-0 text-sm leading-normal text-muted">
          {t("layout.empty.press")}{" "}
          <kbd className="rounded-md border border-line2 bg-surface px-1.5 font-mono text-xs">W</kbd>{" "}
          {t("layout.empty.body")}
        </p>
        <div className="flex flex-wrap justify-center gap-2">
          <Button size="md" icon="wall" onClick={() => dispatch(layoutToolChosen("wall"))}>
            {t("layout.empty.draw")}
          </Button>
          <Button size="md" variant="secondary" icon="image" onClick={ui.pickImage}>
            {t("layout.empty.image")}
          </Button>
          <Button
            size="md"
            variant="secondary"
            icon="area"
            onClick={() => dispatch(layoutToolChosen("area"))}
          >
            {t("layout.empty.area")}
          </Button>
        </div>
      </div>
    </div>
  );
}
