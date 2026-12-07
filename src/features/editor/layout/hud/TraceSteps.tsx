import { useTranslation } from "react-i18next";
import { Icon } from "@/components/Icon";
import { cn } from "@/lib/utils";
import { layoutToolChosen } from "@/store/editorSlice";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { useLayoutUi } from "../layoutUi";
import type { UnderlayImage } from "../useUnderlayImage";

/** Import ✓ · Set scale · Trace walls · Done, as in the design's image flow. */
export function TraceSteps({ image }: { readonly image: UnderlayImage }) {
  const { t } = useTranslation();
  const dispatch = useAppDispatch();
  const tool = useAppSelector((s) => s.editor.layoutTool);
  const ui = useLayoutUi();
  const scaled = ui.scale.b !== null || tool === "trace";
  const step = (done: boolean, current: boolean, label: string, onClick?: () => void, extra?: string) => (
    <li>
      <button
        type="button"
        onClick={onClick}
        aria-current={current ? "step" : undefined}
        className={cn(
          "flex h-8 items-center gap-1.5 rounded-[9px] px-2.5",
          current ? "bg-accent-soft font-semibold text-accent-ink" : "text-muted hover:bg-sunken",
        )}
      >
        {done && !current && <Icon name="check" size={15} />}
        {label}
        {extra && <span className="font-mono text-xs font-normal">{extra}</span>}
      </button>
    </li>
  );
  return (
    <>
      <ol
        aria-label={t("layout.trace.steps")}
        className="absolute top-3.5 left-1/2 m-0 flex -translate-x-1/2 list-none items-center gap-1.5 rounded-[14px] bg-surface p-1.5 text-[13px] whitespace-nowrap shadow-pop"
      >
        {step(true, false, t("layout.trace.import"), ui.pickImage)}
        {step(scaled, tool === "image", t("layout.trace.scale"), () => {
          dispatch(layoutToolChosen("image"));
          ui.setScale({ picking: true, a: null, b: null });
        })}
        {step(
          ui.trace.traced > 0,
          tool === "trace",
          t("layout.trace.trace"),
          () => dispatch(layoutToolChosen("trace")),
          ui.trace.traced > 0 ? String(ui.trace.traced) : undefined,
        )}
        <li>
          <button
            type="button"
            onClick={() => dispatch(layoutToolChosen("select"))}
            className="h-8 rounded-[9px] bg-ink px-3 text-[13px] font-semibold text-surface"
          >
            {t("common.done")}
          </button>
        </li>
      </ol>
      {ui.scale.picking && (
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 rounded-xl bg-ink px-3.5 py-2 text-[13px] text-surface shadow-pop">
          {ui.scale.a ? t("layout.trace.pickSecond") : t("layout.trace.pickFirst")}
        </div>
      )}
      {tool === "trace" && !image.luma && image.url && (
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 rounded-xl bg-surface px-3.5 py-2 text-[13px] text-muted shadow-card">
          {t("layout.trace.preparing")}
        </div>
      )}
      {image.missing && (
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 rounded-xl bg-surface px-3.5 py-2 text-[13px] text-muted shadow-card">
          {t("layout.trace.otherDevice")}
        </div>
      )}
    </>
  );
}
