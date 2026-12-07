import { useTranslation } from "react-i18next";
import { Button } from "@/components/Button";
import { Icon } from "@/components/Icon";
import { Segmented } from "@/components/Segmented";
import { AppHeader } from "@/features/header/AppHeader";
import { ApartmentCard } from "./ApartmentCard";
import { EmptyApartments } from "./EmptyApartments";
import { NewApartmentModal } from "./NewApartmentModal";
import { SearchBox } from "./SearchBox";
import { SharedState } from "./SharedState";
import { useApartmentsLogic } from "./useApartmentsLogic";

export function ApartmentsPage() {
  const { t } = useTranslation();
  const a = useApartmentsLogic();
  return (
    <div className="min-h-full bg-bg">
      <AppHeader>
        <SearchBox value={a.query} onChange={a.setQuery} />
      </AppHeader>
      <main className="mx-auto flex max-w-[1240px] flex-col gap-7 px-8 pt-10 pb-14 max-sm:px-4">
        <div className="flex flex-wrap items-end justify-between gap-5">
          <div className="flex flex-col gap-1.5">
            <h1 className="m-0 text-[34px] font-bold tracking-[-0.02em]">{t("apartments.title")}</h1>
            <p className="m-0 text-[15px] text-muted">
              {t("apartments.summary", {
                count: a.counts.total,
                local: a.counts.local,
                synced: a.counts.synced,
              })}
              {a.counts.shared > 0 && ` · ${t("collab.summaryShared", { count: a.counts.shared })}`}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <Segmented
              label={t("apartments.filter")}
              value={a.filter}
              onChange={a.setFilter}
              className="rounded-xl [&>button]:h-[34px] [&>button]:px-3.5"
              options={[
                { value: "all", label: t("apartments.filterAll") },
                { value: "local", label: t("apartments.filterLocal") },
                { value: "synced", label: t("apartments.filterSynced") },
                { value: "shared", label: t("collab.filterShared") },
              ]}
            />
            <span className="flex h-10 items-center gap-1.5 rounded-xl border border-line bg-surface px-3 text-[13px] font-medium text-ink2">
              {t("apartments.sortedBy")}
            </span>
            <Button size="md" icon="plus" onClick={() => a.openNew("blank")} className="rounded-xl text-sm">
              {t("apartments.newApartment")}
            </Button>
          </div>
        </div>
        {a.filter === "shared" && a.sharedState !== "ready" ? (
          <SharedState state={a.sharedState} onRetry={a.retrySync} />
        ) : a.loaded && a.counts.total === 0 ? (
          <EmptyApartments onNew={a.openNew} />
        ) : (
          <div
            className="grid gap-5"
            style={{ gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))" }}
          >
            <NewCard onClick={() => a.openNew("blank")} />
            {a.visible.map((apartment) => (
              <ApartmentCard
                key={apartment.id}
                apartment={apartment}
                signedIn={a.signedIn}
                syncing={a.syncing}
                userId={a.userId}
                onDelete={a.remove}
                onDuplicate={a.duplicate}
                onToggleSync={a.toggleSync}
                onShare={a.share}
                onLeave={a.leave}
              />
            ))}
          </div>
        )}
        {a.query && a.visible.length === 0 && a.counts.total > 0 && (
          <p className="m-0 text-sm text-muted">{t("apartments.noMatches", { query: a.query })}</p>
        )}
        <p className="m-0 flex items-center gap-2 text-[13px] text-muted">
          <Icon name="device" size={16} />
          {t("apartments.footer")}
        </p>
      </main>
      <NewApartmentModal open={a.newOpen} initialStart={a.newStart} onOpenChange={a.setNewOpen} />
    </div>
  );
}

function NewCard({ onClick }: { readonly onClick: () => void }) {
  const { t } = useTranslation();
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex min-h-[300px] flex-col items-center justify-center gap-3.5 rounded-[20px] border-[1.5px] border-dashed border-line2 bg-transparent text-base font-semibold text-ink2 hover:bg-surface2"
    >
      <span className="flex size-14 items-center justify-center rounded-2xl bg-accent-soft text-accent-ink">
        <Icon name="plus" size={26} />
      </span>
      {t("apartments.newApartment")}
      <span className="text-[13px] font-normal text-muted">{t("apartments.newCardHint")}</span>
    </button>
  );
}
