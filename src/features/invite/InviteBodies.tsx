import { useTranslation } from "react-i18next";
import type { InvitePreviewDto } from "@/api/generated/model";
import { Avatar } from "@/components/Avatar";
import { Button } from "@/components/Button";
import { Icon, type IconName } from "@/components/Icon";
import { ProviderButtons } from "@/features/welcome/ProviderButtons";
import { relativeTime } from "@/lib/format";
import { firstName } from "@/local/access";
import { ExpiryLine, InviteSummary } from "./InviteSummary";
import type { useInviteLogic } from "./useInviteLogic";

type Logic = ReturnType<typeof useInviteLogic>;

/** The open invite: who sent it, what it is, then sign in or join. */
export function OfferBody({
  invite: i,
  logic,
}: {
  readonly invite: InvitePreviewDto;
  readonly logic: Logic;
}) {
  const { t } = useTranslation();
  const owner = firstName(i.owner.name);
  const signedIn = logic.view === "ready";
  const role = i.role === "EDITOR" ? "editor" : "viewer";
  return (
    <>
      <div className="flex items-center gap-2.5 text-sm">
        <Avatar person={i.owner} size={30} />
        <span>{t("invite.invitedYou", { name: i.owner.name })}</span>
      </div>
      <h1 className="m-0 text-2xl font-bold leading-[1.15] tracking-[-0.02em]">
        {signedIn
          ? t("invite.joinTitleSignedIn", { name: i.apartmentName })
          : t("invite.joinTitle", { name: i.apartmentName })}
      </h1>
      <InviteSummary invite={i} />
      <ExpiryLine invite={i} />
      {signedIn ? (
        <JoinActions logic={logic} note={t(`invite.joinNote_${role}`, { owner })} />
      ) : (
        <SignInActions logic={logic} owner={owner} />
      )}
    </>
  );
}

function JoinActions({ logic, note }: { readonly logic: Logic; readonly note: string }) {
  const { t } = useTranslation();
  return (
    <>
      {logic.me && (
        <div className="flex items-center gap-2.5 rounded-xl border border-line px-3 py-2 text-[13px]">
          <Avatar person={{ id: logic.me.sub, name: logic.me.name ?? "" }} size={26} />
          <span className="flex flex-1 flex-col">
            <span className="text-xs text-muted">{t("invite.signedInAs")}</span>
            <b className="truncate">{logic.me.email ?? logic.me.name}</b>
          </span>
        </div>
      )}
      <p className="m-0 text-[13px] leading-normal text-muted">{note}</p>
      <div className="flex flex-col gap-2">
        <Button
          action="invite.accept"
          size="lg"
          icon="arrowRight"
          loading={logic.joining}
          onClick={logic.join}
        >
          {logic.joining ? t("invite.joining") : t("invite.join")}
        </Button>
        <Button size="lg" variant="ghost" disabled={logic.joining} onClick={logic.goToApartments}>
          {t("invite.notNow")}
        </Button>
      </div>
    </>
  );
}

function SignInActions({ logic, owner }: { readonly logic: Logic; readonly owner: string }) {
  const { t } = useTranslation();
  return (
    <>
      <p className="m-0 text-sm leading-normal text-muted">{t("invite.signInToAccept", { owner })}</p>
      {/* Capture phase: remember the invite before the provider link or route change takes over. */}
      <div className="flex flex-col gap-2" onClickCapture={logic.beforeSignIn}>
        <ProviderButtons />
        <Button size="lg" variant="secondary" icon="mail" onClick={logic.signInWithEmail}>
          {t("invite.signInEmail")}
        </Button>
      </div>
      <span className="text-center text-[13px] text-muted">
        {t("invite.newHere")}{" "}
        <button
          type="button"
          onClick={logic.register}
          className="font-semibold text-accent-ink hover:underline"
        >
          {t("invite.createAccount")}
        </button>
      </span>
      <p className="m-0 flex gap-2.5 rounded-xl border border-line bg-surface2 px-3 py-2.5 text-[12.5px] leading-[1.45] text-ink2">
        <Icon name="device" size={16} className="mt-px shrink-0 text-muted" />
        {t("invite.localStays")}
      </p>
    </>
  );
}

/** States where there is nothing to accept: an icon, what happened, and one way on. */
export function OutcomeBody({
  invite: i,
  logic,
}: {
  readonly invite?: InvitePreviewDto;
  readonly logic: Logic;
}) {
  const { t, i18n } = useTranslation();
  const owner = firstName(i?.owner.name ?? "");
  const role = i?.myRole === "VIEWER" || i?.role === "VIEWER" ? "viewer" : "editor";
  const name = i?.apartmentName ?? "";
  const states = {
    member: { icon: "check", title: t("invite.memberTitle", { name }), body: t(`invite.memberBody_${role}`) },
    owner: { icon: "users", title: t("invite.ownerTitle"), body: t(`invite.ownerBody_${role}`, { name }) },
    expired: { icon: "clock", title: t("invite.expiredTitle"), body: t("invite.expiredBody", { owner }) },
    revoked: { icon: "link", title: t("invite.revokedTitle"), body: t("invite.revokedBody", { owner }) },
    full: {
      icon: "users",
      title: t("invite.fullTitle", { name }),
      body: t("invite.fullBody", { max: i?.maxMembers ?? 10, owner }),
    },
    notFound: { icon: "link", title: t("invite.notFoundTitle"), body: t("invite.notFoundBody") },
    error: { icon: "cloudOff", title: t("invite.errorTitle"), body: t("invite.errorBody") },
  } satisfies Record<string, { icon: IconName; title: string; body: string }>;
  const s = states[logic.view as keyof typeof states];
  return (
    <>
      <span className="flex size-12 items-center justify-center rounded-[14px] bg-sunken text-ink2">
        <Icon name={s.icon} size={24} />
      </span>
      <h1 className="m-0 text-[22px] font-bold leading-[1.2] tracking-[-0.02em]">{s.title}</h1>
      <p className="m-0 text-sm leading-normal text-muted">{s.body}</p>
      {i && logic.view === "expired" && (
        <span className="text-[12.5px] text-muted">
          {t("invite.sentAgo", {
            name: owner,
            when: relativeTime(t, Date.parse(i.createdAt), Date.now(), i18n.language),
          })}
        </span>
      )}
      {i && (logic.view === "member" || logic.view === "owner") && <InviteSummary invite={i} />}
      <OutcomeActions logic={logic} />
    </>
  );
}

function OutcomeActions({ logic }: { readonly logic: Logic }) {
  const { t } = useTranslation();
  if (logic.view === "member")
    return (
      <Button size="lg" icon="arrowRight" onClick={logic.openApartment}>
        {t("invite.openApartment")}
      </Button>
    );
  if (logic.view === "owner") {
    return (
      <div className="grid grid-cols-2 gap-2">
        <Button size="lg" icon="users" onClick={logic.manageSharing}>
          {t("invite.manageSharing")}
        </Button>
        <Button size="lg" variant="secondary" onClick={logic.openApartment}>
          {t("invite.open")}
        </Button>
      </div>
    );
  }
  if (logic.view === "error")
    return (
      <Button size="lg" variant="secondary" icon="refresh" onClick={logic.retry}>
        {t("invite.tryAgain")}
      </Button>
    );
  return (
    <Button size="lg" variant="secondary" onClick={logic.goToApartments}>
      {t("invite.goToApartments")}
    </Button>
  );
}
