import { useTranslation } from "react-i18next";
import { Icon } from "@/components/Icon";
import type { GenericItem } from "@/domain/catalogue";
import { cn } from "@/lib/utils";
import { placingArmed } from "@/store/editorSlice";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { useFurnishUi } from "../furnishUi";
import { filterGeneric, sizeRange, THUMBS } from "./lib";

export function GenericList() {
  const { t } = useTranslation();
  const ui = useFurnishUi();
  const name = (id: string) => t(`catalogue.item.${id}` as "catalogue.item.sofa");
  const items = filterGeneric(ui.category, ui.query, name);
  const lead = ui.query
    ? t("catalogue.results", { count: items.length })
    : t("catalogue.genericLead", { category: t(`catalogue.category.${ui.category}`), count: items.length });
  return (
    <>
      <span className="text-xs text-muted">{lead}</span>
      <div className="grid grid-cols-2 gap-2.5">
        {items.map((g) => (
          <GenericCard key={g.id} item={g} name={name(g.id)} />
        ))}
      </div>
    </>
  );
}

function GenericCard({ item, name }: { readonly item: GenericItem; readonly name: string }) {
  const { t } = useTranslation();
  const dispatch = useAppDispatch();
  const placing = useAppSelector((s) => s.editor.placing);
  const armed = placing?.source === "generic" && placing.id === item.id;
  return (
    <button
      type="button"
      aria-pressed={armed}
      title={t("catalogue.placeHint")}
      onClick={() => dispatch(placingArmed(armed ? null : { source: "generic", id: item.id }))}
      className={cn(
        "flex flex-col gap-1.5 rounded-[14px] bg-surface p-2 text-left",
        armed ? "border-[1.5px] border-accent" : "border border-line hover:border-line2",
      )}
    >
      <span className="block h-[78px] rounded-[10px] bg-surface2">
        <svg viewBox="0 0 100 70" width="100%" height="100%" aria-hidden="true">
          {THUMBS[item.shape].map(([x, y, w, h, rx]) => (
            <rect
              key={`${x}-${y}-${w}`}
              x={x}
              y={y}
              width={w}
              height={h}
              rx={rx}
              fill="var(--furn)"
              stroke="var(--furn-line)"
              strokeWidth={1.2}
            />
          ))}
        </svg>
      </span>
      <span className="px-0.5 text-[13px] font-semibold">{name}</span>
      <span className="flex items-center justify-between px-0.5 font-mono text-[11px] text-muted">
        {sizeRange(item)}
        <Icon name="drag" size={14} />
      </span>
    </button>
  );
}
