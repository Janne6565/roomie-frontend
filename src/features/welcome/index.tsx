import { Link } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/Button";
import { Icon } from "@/components/Icon";
import { Logo } from "@/components/Logo";
import { AuthForm } from "./AuthForm";
import { ProviderButtons } from "./ProviderButtons";
import { useWelcomeLogic } from "./useWelcomeLogic";
import { WelcomeHero } from "./WelcomeHero";

export function WelcomePage() {
  const { t } = useTranslation();
  const { continueLocally, oauthError } = useWelcomeLogic();
  return (
    <div className="flex min-h-full flex-wrap bg-bg">
      <section className="flex min-w-0 flex-[999_1_560px] flex-col gap-8 px-12 pt-10 pb-12 max-sm:px-5">
        <Logo />
        <WelcomeHero />
      </section>
      <section className="flex min-w-0 flex-[1_1_440px] flex-col items-center justify-center px-14 py-10 max-sm:px-5">
        <div className="flex w-full max-w-[400px] flex-col gap-6">
          <div className="flex flex-col gap-2.5">
            <h1 className="m-0 text-[40px] leading-[1.08] font-bold tracking-[-0.025em]">
              {t("welcome.title")}
            </h1>
            <p className="m-0 text-base leading-normal text-muted">{t("welcome.lead")}</p>
          </div>
          <div className="flex flex-col gap-2">
            <Button
              size="xl"
              icon="device"
              onClick={continueLocally}
              className="shadow-[0_1px_0_rgba(255,255,255,.2)_inset,0_6px_16px_rgba(46,94,126,.25)]"
            >
              {t("welcome.continueLocally")}
            </Button>
            <span className="text-center text-[13px] text-muted">{t("welcome.continueLocallyHint")}</span>
          </div>
          <div className="flex items-center gap-3 text-[13px] text-muted">
            <span className="h-px flex-1 bg-line" />
            {t("welcome.divider")}
            <span className="h-px flex-1 bg-line" />
          </div>
          {oauthError && (
            <p role="alert" className="m-0 rounded-xl bg-danger-soft px-3.5 py-2.5 text-[13px] text-danger">
              {t(`welcome.errors.${oauthError}`)}
            </p>
          )}
          <ProviderButtons />
          <AuthForm />
          <WhySignIn />
          <Link
            to="/privacy"
            className="self-center text-[13px] text-muted underline-offset-2 hover:underline"
          >
            {t("legal.privacy")}
          </Link>
        </div>
      </section>
    </div>
  );
}

function WhySignIn() {
  const { t } = useTranslation();
  return (
    <div className="flex gap-3 rounded-[14px] border border-line bg-surface px-4 py-3.5">
      <Icon name="cloudCheck" size={20} className="mt-px shrink-0 text-accent-ink" />
      <p className="m-0 text-[13px] leading-normal text-ink2">
        <strong className="text-ink">{t("welcome.whyTitle")}</strong> {t("welcome.whyBody")}
      </p>
    </div>
  );
}
