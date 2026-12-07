import { useTranslation } from "react-i18next";
import { Logo } from "@/components/Logo";
import { displayUrl, inviteUrl } from "@/features/share/lib";
import { OfferBody, OutcomeBody } from "./InviteBodies";
import { useInviteLogic } from "./useInviteLogic";

export { PendingInviteRedirect } from "./PendingInviteRedirect";

/** /invite/<token>: standalone, like the welcome page, because the visitor may have no account yet. */
export function InvitePage() {
  const { t } = useTranslation();
  const logic = useInviteLogic();
  const offer = logic.invite && (logic.view === "ready" || logic.view === "signedOut");
  return (
    <div className="flex min-h-full flex-col bg-bg bg-[radial-gradient(var(--color-line)_1.2px,transparent_1.4px)] bg-size-[24px_24px] text-ink">
      <header className="flex items-center justify-between gap-4 px-8 py-5 max-sm:px-4">
        <Logo />
        <span className="font-mono text-xs text-muted max-sm:hidden">
          {displayUrl(inviteUrl(logic.token))}
        </span>
      </header>
      <main className="flex flex-1 flex-col items-center justify-center gap-5 px-4 pt-2 pb-8">
        <div
          aria-busy={logic.view === "loading"}
          className="flex w-[440px] max-w-full flex-col gap-[18px] rounded-3xl bg-surface p-[26px] shadow-pop"
        >
          {logic.view === "loading" ? (
            <Loading label={t("invite.loading")} />
          ) : offer && logic.invite ? (
            <OfferBody invite={logic.invite} logic={logic} />
          ) : (
            <OutcomeBody invite={logic.invite} logic={logic} />
          )}
        </div>
        <p className="m-0 max-w-[440px] text-center text-[12.5px] leading-normal text-muted">
          {t("invite.about")}
        </p>
      </main>
    </div>
  );
}

function Loading({ label }: { readonly label: string }) {
  return (
    <div role="status" className="flex flex-col gap-3.5">
      <span className="sr-only">{label}</span>
      <div className="h-4 w-1/2 animate-pulse rounded bg-sunken" />
      <div className="h-7 w-4/5 animate-pulse rounded bg-sunken" />
      <div className="h-[76px] animate-pulse rounded-2xl bg-sunken" />
      <div className="h-[46px] animate-pulse rounded-xl bg-sunken" />
    </div>
  );
}
