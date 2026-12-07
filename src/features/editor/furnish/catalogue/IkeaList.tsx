import { useTranslation } from "react-i18next";
import type { IkeaProductDto } from "@/api/generated/model";
import { Button } from "@/components/Button";
import { Icon } from "@/components/Icon";
import { cn } from "@/lib/utils";
import { useAppSelector } from "@/store/hooks";
import { useFurnishUi } from "../furnishUi";
import { useIkeaSearch } from "./useIkeaSearch";

export function IkeaList() {
  const { t } = useTranslation();
  const ui = useFurnishUi();
  const search = useIkeaSearch(ui.query);
  if (search.query.length < 2)
    return <p className="m-0 text-xs leading-normal text-muted">{t("catalogue.ikeaLead")}</p>;
  if (search.failed)
    return (
      <div className="flex flex-col items-start gap-2 text-[13px] text-muted">
        {t("catalogue.ikeaFailed")}
        <Button size="sm" variant="secondary" icon="refresh" onClick={search.retry}>
          {t("common.retry")}
        </Button>
      </div>
    );
  if (search.loading && search.products.length === 0)
    return <p className="m-0 text-xs text-muted">{t("catalogue.searching")}</p>;
  if (search.products.length === 0)
    return <p className="m-0 text-xs text-muted">{t("catalogue.noResults", { query: search.query })}</p>;
  return (
    <>
      <PhotoLiftFilter />
      <span className="text-xs text-muted">{t("catalogue.ikeaLead")}</span>
      {search.products.map((p) => (
        <IkeaCard key={p.itemNo} product={p} />
      ))}
    </>
  );
}

/**
 * Tone curve for product photos in dark mode (index.css --photo-filter). Maps 0..0.9 onto 0..0.75 and
 * stretches the top 10% over the rest, so a white product on IKEA's white backdrop gets visible edges.
 */
function PhotoLiftFilter() {
  const table = "0 0.083 0.167 0.25 0.333 0.417 0.5 0.583 0.667 0.75 1";
  return (
    <svg aria-hidden="true" className="absolute size-0">
      <filter id="photo-lift" colorInterpolationFilters="sRGB">
        <feComponentTransfer>
          <feFuncR type="table" tableValues={table} />
          <feFuncG type="table" tableValues={table} />
          <feFuncB type="table" tableValues={table} />
        </feComponentTransfer>
      </filter>
    </svg>
  );
}

function IkeaCard({ product }: { readonly product: IkeaProductDto }) {
  const { t } = useTranslation();
  const ui = useFurnishUi();
  const placing = useAppSelector((s) => s.editor.placing);
  const loading = ui.ikea.active?.itemNo === product.itemNo ? ui.ikea.active : null;
  const armed = placing?.source === "ikea" && placing.id === product.itemNo;
  const percent = loading?.total ? Math.round((loading.loaded / loading.total) * 100) : null;
  const art = product.itemNo.replace(/^(\d{3})(\d{3})(\d{2})$/, "$1.$2.$3");
  return (
    <button
      type="button"
      onClick={() => ui.ikea.start(product)}
      aria-pressed={armed}
      className={cn(
        "relative flex gap-3 rounded-[14px] bg-surface p-2 text-left",
        armed || loading ? "border-[1.5px] border-accent" : "border border-line hover:border-line2",
      )}
    >
      <span className="relative flex size-[92px] flex-none items-center justify-center overflow-hidden rounded-[10px] bg-photo-tile text-line2">
        {product.imageUrl ? (
          <img
            src={product.imageUrl}
            alt=""
            loading="lazy"
            className="size-full object-contain mix-blend-multiply [filter:var(--photo-filter)]"
          />
        ) : (
          <Icon name="sofa" size={28} />
        )}
        {product.hasModel && (
          <span
            title={t("catalogue.ikeaHasModel")}
            className="absolute top-1 right-1 flex items-center gap-0.5 rounded-md bg-surface px-1 py-px font-mono text-[10px] font-semibold text-ink shadow-card"
          >
            <Icon name="cube" size={11} strokeWidth={2} label={t("catalogue.ikeaHasModel")} />
            3D
          </span>
        )}
      </span>
      <span className="flex min-w-0 flex-col gap-[3px] pt-0.5">
        <span className="text-sm font-bold tracking-[.02em]">{product.name}</span>
        <span className="truncate text-xs text-ink2">{product.typeName}</span>
        <span className="font-mono text-[11px] text-muted">Art. {art}</span>
        {product.measureText && (
          <span className="truncate font-mono text-[11px] text-muted">{product.measureText}</span>
        )}
        {product.price && (
          <span className="font-mono text-[13px] font-semibold text-ink">{product.price}</span>
        )}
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
