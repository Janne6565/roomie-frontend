import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/Button";
import { Icon } from "@/components/Icon";
import { formatArea } from "@/lib/format";
import { cn } from "@/lib/utils";
import { layoutToolChosen } from "@/store/editorSlice";
import { useAppDispatch } from "@/store/hooks";
import { useLayoutUi } from "../layoutUi";
import type { UnderlayImage } from "../useUnderlayImage";
import { AreaFigure } from "./AreaFigure";
import { useAreaSolution } from "./useAreaSolution";

/** Area mode: the rough sketch next to the version scaled to the typed area. */
export function AreaView({
  image,
  onDropFile,
}: {
  readonly image: UnderlayImage;
  readonly onDropFile: (file: File) => void;
}) {
  const { t } = useTranslation();
  const dispatch = useAppDispatch();
  const { plan, rooms, sketched, solution } = useAreaSolution();
  if (rooms.length === 0) {
    return (
      <section
        aria-label={t("layout.area.title")}
        className="plan-canvas flex min-w-0 flex-[999_1_560px] items-stretch gap-6 p-6 max-lg:flex-col"
      >
        <ReferenceFigure url={image.url} onDropFile={onDropFile} />
        <div className="m-auto flex max-w-[440px] flex-col items-center gap-3.5 text-center">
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
        <ReferenceFigure url={image.url} onDropFile={onDropFile} />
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

/** The floor plan picture from the listing, shown as it is next to the sketch to compare against. */
function ReferenceFigure({
  url,
  onDropFile,
}: {
  readonly url: string | null;
  readonly onDropFile: (file: File) => void;
}) {
  const { t } = useTranslation();
  const { pickImage } = useLayoutUi();
  const [dragging, setDragging] = useState(false);
  return (
    <figure
      onDragOver={(e) => {
        if (!e.dataTransfer.types.includes("Files")) return;
        e.preventDefault();
        setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDragging(false);
        const file = e.dataTransfer.files[0];
        if (file) onDropFile(file);
      }}
      className={cn(
        "m-0 flex min-h-[220px] min-w-0 flex-col overflow-hidden rounded-[18px] bg-surface",
        url ? "flex-1 border border-line" : "flex-[0.6] border border-dashed border-line2",
        dragging && "border-accent bg-accent-soft",
      )}
    >
      <figcaption className="flex items-center justify-between gap-2 px-4 py-3 text-[13px] text-muted">
        <b className="text-ink">{t("layout.area.reference")}</b>
        {url && (
          <Button size="sm" variant="ghost" icon="image" onClick={pickImage}>
            {t("layout.area.referenceReplace")}
          </Button>
        )}
      </figcaption>
      <div className="flex min-h-0 flex-1 bg-canvas px-4 pt-2 pb-4">
        {url ? (
          <a
            href={url}
            target="_blank"
            rel="noreferrer"
            className="flex min-h-0 flex-1"
            title={t("layout.area.referenceOpen")}
          >
            <img
              src={url}
              alt={t("layout.area.reference")}
              className="min-h-0 w-full flex-1 object-contain"
            />
          </a>
        ) : (
          <div className="m-auto flex max-w-[240px] flex-col items-center gap-2.5 text-center">
            <p className="m-0 text-sm text-muted">{t("layout.area.referenceEmpty")}</p>
            <Button size="md" variant="secondary" icon="image" onClick={pickImage}>
              {t("layout.area.referenceAdd")}
            </Button>
          </div>
        )}
      </div>
    </figure>
  );
}
