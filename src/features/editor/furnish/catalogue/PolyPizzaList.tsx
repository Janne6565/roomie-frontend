import { useTranslation } from "react-i18next";
import type { PolyPizzaModelDto } from "@/api/generated/model";
import { Button } from "@/components/Button";
import { Icon } from "@/components/Icon";
import { cn } from "@/lib/utils";
import { useAppSelector } from "@/store/hooks";
import { useFurnishUi } from "../furnishUi";
import { usePolyPizzaSearch } from "./usePolyPizzaSearch";

export function PolyPizzaList() {
  const { t } = useTranslation();
  const ui = useFurnishUi();
  const search = usePolyPizzaSearch(ui.query);
  return (
    <>
      <Results search={search} />
      {/* Poly Pizza's terms: say the models come from them, with a link. */}
      <p className="m-0 mt-auto pt-2 text-[11px] leading-normal text-muted">
        {t("catalogue.polyCredit")}{" "}
        <a href="https://poly.pizza" target="_blank" rel="noreferrer" className="text-accent-ink underline">
          poly.pizza
        </a>
      </p>
    </>
  );
}

function Results({ search }: { readonly search: ReturnType<typeof usePolyPizzaSearch> }) {
  const { t } = useTranslation();
  if (search.query.length < 2)
    return <p className="m-0 text-xs leading-normal text-muted">{t("catalogue.polyLead")}</p>;
  if (search.disabled) return <p className="m-0 text-[13px] text-muted">{t("catalogue.polyDisabled")}</p>;
  if (search.failed && search.models.length === 0)
    return (
      <div className="flex flex-col items-start gap-2 text-[13px] text-muted">
        {t("catalogue.polyFailed")}
        <Button size="sm" variant="secondary" icon="refresh" onClick={search.retry}>
          {t("common.retry")}
        </Button>
      </div>
    );
  if (search.loading && search.models.length === 0)
    return <p className="m-0 text-xs text-muted">{t("catalogue.polySearching")}</p>;
  if (search.models.length === 0)
    return <p className="m-0 text-xs text-muted">{t("catalogue.noResults", { query: search.query })}</p>;
  return (
    <>
      <span className="text-xs text-muted">{t("catalogue.polyLead")}</span>
      <div className="grid grid-cols-2 gap-2">
        {search.models.map((m) => (
          <PolyCard key={m.id} model={m} />
        ))}
      </div>
      {search.hasMore && (
        <Button size="sm" variant="secondary" onClick={search.loadMore} disabled={search.loadingMore}>
          {search.loadingMore ? t("catalogue.polySearching") : t("catalogue.loadMore")}
        </Button>
      )}
    </>
  );
}

function PolyCard({ model }: { readonly model: PolyPizzaModelDto }) {
  const { t } = useTranslation();
  const ui = useFurnishUi();
  const placing = useAppSelector((s) => s.editor.placing);
  const loading = ui.poly.active?.id === model.id ? ui.poly.active : null;
  const armed = placing?.source === "polypizza" && placing.id === model.id;
  const percent = loading?.total ? Math.round((loading.loaded / loading.total) * 100) : null;
  return (
    <button
      type="button"
      onClick={() => ui.poly.start(model)}
      aria-pressed={armed}
      title={model.attribution}
      className={cn(
        "relative flex min-w-0 flex-col gap-1 rounded-[14px] bg-surface p-2 text-left",
        armed || loading ? "border-[1.5px] border-accent" : "border border-line hover:border-line2",
      )}
    >
      <span className="flex aspect-square w-full items-center justify-center overflow-hidden rounded-[10px] bg-photo-tile text-line2">
        {model.thumbnailUrl ? (
          <img src={model.thumbnailUrl} alt="" loading="lazy" className="size-full object-contain" />
        ) : (
          <Icon name="sofa" size={28} />
        )}
      </span>
      <span className="truncate text-[13px] font-bold">{model.title}</span>
      <span className="flex min-w-0 items-center gap-1.5">
        <span className="truncate text-[11px] text-ink2">
          {t("catalogue.polyBy", { creator: model.creator })}
        </span>
        <span className="ml-auto flex-none rounded bg-sunken px-1 font-mono text-[10px] text-muted">
          {model.licence}
        </span>
      </span>
      {loading && (
        <span
          role="status"
          className="absolute right-2 bottom-2 left-2 flex flex-col gap-[5px] rounded-[10px] bg-surface px-2.5 py-2 text-xs shadow-card"
        >
          <span className="flex justify-between text-ink2">
            <b>{t("catalogue.importing")}</b>
            <span className="font-mono">{percent !== null ? `${percent}%` : "…"}</span>
          </span>
          <span className="block h-1 rounded bg-sunken">
            <span className="block h-full rounded bg-accent" style={{ width: `${percent ?? 10}%` }} />
          </span>
        </span>
      )}
    </button>
  );
}
