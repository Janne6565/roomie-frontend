import { useTranslation } from "react-i18next";
import { Button } from "@/components/Button";
import { Icon } from "@/components/Icon";
import { formatArea } from "@/lib/format";
import { layoutToolChosen } from "@/store/editorSlice";
import { useAppDispatch } from "@/store/hooks";
import { AreaFigure } from "./AreaFigure";
import { useAreaSolution } from "./useAreaSolution";

/** Area mode: the rough sketch next to the version scaled to the typed area. */
export function AreaView() {
  const { t } = useTranslation();
  const dispatch = useAppDispatch();
  const { plan, rooms, sketched, solution } = useAreaSolution();
  if (rooms.length === 0) {
    return (
      <section
        aria-label={t("layout.area.title")}
        className="plan-canvas flex min-w-0 flex-[999_1_560px] items-center justify-center p-6"
      >
        <div className="flex max-w-[440px] flex-col items-center gap-3.5 text-center">
          <span className="flex size-14 items-center justify-center rounded-2xl bg-accent-soft text-accent-ink">
            <Icon name="area" size={26} />
          </span>
          <h2 className="m-0 text-xl font-bold">{t("layout.area.emptyTitle")}</h2>
          <p className="m-0 text-sm leading-normal text-muted">{t("layout.area.emptyBody")}</p>
          <div className="flex gap-2">
            <Button size="md" icon="room" onClick={() => dispatch(layoutToolChosen("room"))}>
              {t("layout.tool.room")}
            </Button>
            <Button
              size="md"
              variant="secondary"
              icon="wall"
              onClick={() => dispatch(layoutToolChosen("wall"))}
            >
              {t("layout.tool.wall")}
            </Button>
          </div>
        </div>
      </section>
    );
  }
  return (
    <section
      aria-label={t("layout.area.title")}
      className="flex min-w-0 flex-[999_1_560px] flex-col gap-3.5 bg-canvas px-6 py-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-col gap-0.5">
          <span className="text-base font-bold">{t("layout.area.title")}</span>
          <span className="text-[13px] text-muted">{t("layout.area.lead")}</span>
        </div>
        <div className="flex gap-3.5 text-xs text-muted">
          <span className="flex items-center gap-1.5">
            <Icon name="lock" size={14} />
            {t("layout.area.known")}
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-3 w-[18px] rounded-md bg-accent" />
            {t("layout.area.solved")}
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-3 w-[18px] rounded-md border border-line2" />
            {t("layout.area.unknown")}
          </span>
        </div>
      </div>
      <div className="flex min-h-0 flex-1 items-stretch gap-3 max-lg:flex-col">
        <Figure title={t("layout.area.before")} meta={`≈ ${formatArea(sketched)}`} dashed>
          <AreaFigure plan={plan} label={t("layout.area.before")} />
        </Figure>
        <span className="flex size-10 shrink-0 items-center justify-center self-center rounded-full bg-accent text-on-accent shadow-card max-lg:rotate-90">
          <Icon name="arrowRight" size={20} />
        </span>
        <Figure
          title={t("layout.area.after")}
          meta={
            solution
              ? `${formatArea(solution.area)}${solution.exact ? " ✓" : ""}`
              : t("layout.area.enterArea")
          }
          accent={!!solution}
        >
          {solution ? (
            <AreaFigure plan={solution.plan} reference={plan} label={t("layout.area.after")} />
          ) : (
            <p className="m-auto text-center text-sm text-muted">{t("layout.area.waiting")}</p>
          )}
        </Figure>
      </div>
    </section>
  );
}

function Figure({
  title,
  meta,
  dashed,
  accent,
  children,
}: {
  readonly title: string;
  readonly meta: string;
  readonly dashed?: boolean;
  readonly accent?: boolean;
  readonly children: React.ReactNode;
}) {
  return (
    <figure
      className={`m-0 flex min-h-[220px] min-w-0 flex-1 flex-col overflow-hidden rounded-[18px] bg-surface ${dashed ? "border border-dashed border-line2" : accent ? "border-[1.5px] border-accent" : "border border-line"}`}
    >
      <figcaption className="flex justify-between px-4 py-3 text-[13px] text-muted">
        <b className="text-ink">{title}</b>
        <span className={`font-mono ${accent ? "text-accent-ink" : ""}`}>{meta}</span>
      </figcaption>
      <div className="flex min-h-0 flex-1 bg-canvas px-4 pt-2 pb-4">{children}</div>
    </figure>
  );
}
