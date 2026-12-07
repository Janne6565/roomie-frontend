import { Link } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/Button";
import { Icon, type IconName } from "@/components/Icon";

/** The Shared with me filter when it has nothing to show: why, and what to do. */
export function SharedState({
  state,
  onRetry,
}: {
  readonly state: "signedOut" | "loading" | "error" | "empty";
  readonly onRetry: () => void;
}) {
  const { t } = useTranslation();
  if (state === "loading") {
    return (
      <div
        className="grid gap-5"
        style={{ gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))" }}
        aria-busy="true"
      >
        {[0, 1].map((i) => (
          <div
            key={i}
            className="flex h-[300px] flex-col overflow-hidden rounded-[20px] bg-surface shadow-card"
          >
            <div className="h-[196px] animate-pulse bg-sunken" />
            <div className="m-4 h-4 w-2/3 animate-pulse rounded bg-sunken" />
          </div>
        ))}
      </div>
    );
  }
  const content: Record<typeof state, { icon: IconName; title: string; body: string }> = {
    signedOut: {
      icon: "user",
      title: t("collab.sharedSignedOutTitle"),
      body: t("collab.sharedSignedOutBody"),
    },
    error: { icon: "cloudOff", title: t("collab.sharedErrorTitle"), body: t("collab.sharedErrorBody") },
    empty: { icon: "users", title: t("collab.sharedEmptyTitle"), body: t("collab.sharedEmptyBody") },
  };
  const c = content[state];
  return (
    <div className="flex flex-col items-center gap-3 rounded-[20px] border-[1.5px] border-dashed border-line2 px-6 py-16 text-center">
      <span className="flex size-14 items-center justify-center rounded-2xl bg-accent-soft text-accent-ink">
        <Icon name={c.icon} size={26} />
      </span>
      <h2 className="m-0 text-lg font-bold">{c.title}</h2>
      <p className="m-0 max-w-[440px] text-sm text-muted">{c.body}</p>
      {state === "signedOut" && (
        <Link to="/welcome">
          <Button size="md">{t("share.signIn")}</Button>
        </Link>
      )}
      {state === "error" && (
        <Button size="md" variant="secondary" icon="refresh" onClick={onRetry}>
          {t("share.tryAgain")}
        </Button>
      )}
    </div>
  );
}
