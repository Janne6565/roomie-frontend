import { useTranslation } from "react-i18next";
import { Icon } from "@/components/Icon";
import { CATEGORIES } from "@/domain/catalogue";
import { cn } from "@/lib/utils";
import { useFurnishUi } from "../furnishUi";
import { GenericList } from "./GenericList";
import { IkeaList } from "./IkeaList";
import { PolyPizzaList } from "./PolyPizzaList";

/** Left column of Furnish: Generic, IKEA and Poly Pizza tabs, search, categories, results. */
export function Catalogue() {
  const { t } = useTranslation();
  const ui = useFurnishUi();
  if (ui.collapsed) {
    return (
      <aside
        aria-label={t("catalogue.title")}
        className="flex w-11 flex-none flex-col items-center border-r border-line bg-surface py-3.5"
      >
        <button
          type="button"
          aria-label={t("catalogue.expand")}
          onClick={() => ui.setCollapsed(false)}
          className="flex size-[30px] items-center justify-center rounded-[9px] text-muted hover:bg-sunken"
        >
          <Icon name="chevRight" size={18} />
        </button>
      </aside>
    );
  }
  return (
    <aside
      aria-label={t("catalogue.title")}
      className="flex min-h-0 w-[324px] flex-none flex-col border-r border-line bg-surface max-md:w-[260px]"
    >
      <div className="flex flex-col gap-3 border-b border-line px-4 pt-3.5 pb-3">
        <div className="flex items-center justify-between">
          <h2 className="m-0 text-[15px] font-bold">{t("catalogue.title")}</h2>
          <button
            type="button"
            aria-label={t("catalogue.collapse")}
            onClick={() => ui.setCollapsed(true)}
            className="flex size-[30px] items-center justify-center rounded-[9px] text-muted hover:bg-sunken"
          >
            <Icon name="chevLeft" size={18} />
          </button>
        </div>
        <div
          role="tablist"
          aria-label={t("catalogue.source")}
          className="flex rounded-[11px] bg-sunken p-[3px]"
        >
          {(["generic", "ikea", "polypizza"] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              role="tab"
              aria-selected={ui.tab === tab}
              onClick={() => ui.setTab(tab)}
              className={cn(
                "h-8 flex-1 rounded-lg text-[13px] font-semibold",
                ui.tab === tab ? "bg-surface text-ink shadow-card" : "text-muted",
              )}
            >
              {t(`catalogue.tab.${tab}`)}
            </button>
          ))}
        </div>
        <label className="flex h-[38px] items-center gap-2 rounded-[11px] border border-line2 px-3 text-muted focus-within:border-accent">
          <Icon name="search" size={17} />
          <input
            type="search"
            aria-label={t("catalogue.search")}
            placeholder={
              ui.tab === "ikea"
                ? t("catalogue.searchIkea")
                : ui.tab === "polypizza"
                  ? t("catalogue.searchPoly")
                  : t("catalogue.searchGeneric")
            }
            value={ui.query}
            onChange={(e) => ui.setQuery(e.target.value)}
            className="min-w-0 flex-1 border-none bg-transparent text-[13px] text-ink outline-none"
          />
        </label>
        {ui.tab === "generic" && <Categories />}
      </div>
      <div className="flex min-h-0 flex-1 flex-col gap-2.5 overflow-auto px-4 pt-3 pb-4">
        {ui.tab === "generic" ? <GenericList /> : ui.tab === "ikea" ? <IkeaList /> : <PolyPizzaList />}
      </div>
    </aside>
  );
}

function Categories() {
  const { t } = useTranslation();
  const ui = useFurnishUi();
  const all = [...CATEGORIES, { id: "all" as const, icon: "grid" as const }];
  return (
    <div className="grid grid-cols-5 gap-1">
      {all.map((c) => (
        <button
          key={c.id}
          type="button"
          aria-pressed={ui.category === c.id}
          onClick={() => {
            ui.setCategory(c.id);
            ui.setQuery("");
          }}
          className={cn(
            "flex flex-col items-center gap-[3px] rounded-[10px] pt-[7px] pb-1.5 text-[10.5px] font-medium",
            ui.category === c.id ? "bg-accent-soft text-accent-ink" : "text-ink2 hover:bg-sunken",
          )}
        >
          <Icon name={c.icon} size={18} />
          {t(`catalogue.category.${c.id}`)}
        </button>
      ))}
    </div>
  );
}
