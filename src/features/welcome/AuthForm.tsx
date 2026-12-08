import { useTranslation } from "react-i18next";
import { Button } from "@/components/Button";
import { FormField } from "@/components/FormField";
import { useAuthFormLogic } from "./useAuthFormLogic";

export function AuthForm() {
  const { t } = useTranslation();
  const f = useAuthFormLogic();
  const register = f.mode === "register";
  return (
    <form className="m-0 flex flex-col gap-3" onSubmit={f.submit} noValidate>
      {register && (
        <FormField
          label={t("welcome.displayName")}
          placeholder={t("welcome.displayNamePlaceholder")}
          autoComplete="name"
          value={f.displayName}
          onChange={(e) => f.setDisplayName(e.target.value)}
        />
      )}
      <FormField
        label={t("welcome.email")}
        type="email"
        placeholder={t("welcome.emailPlaceholder")}
        autoComplete="email"
        value={f.email}
        onChange={(e) => f.setEmail(e.target.value)}
      />
      <FormField
        label={t("welcome.password")}
        type="password"
        placeholder="••••••••"
        autoComplete={register ? "new-password" : "current-password"}
        value={f.password}
        onChange={(e) => f.setPassword(e.target.value)}
        aside={
          !register && (
            <button
              type="button"
              className="font-medium text-accent-ink hover:underline"
              onClick={f.toggleForgot}
            >
              {t("welcome.forgot")}
            </button>
          )
        }
      />
      {f.showForgot && <p className="m-0 text-xs leading-normal text-muted">{t("welcome.forgotHint")}</p>}
      {f.error && (
        <p role="alert" className="m-0 text-[13px] text-danger">
          {t(`welcome.errors.${f.error}`)}
        </p>
      )}
      <Button action="auth.submit" type="submit" variant="strong" loading={f.pending} disabled={!f.canSubmit}>
        {register ? t("welcome.createAccount") : t("welcome.signIn")}
      </Button>
      <span className="text-center text-[13px] text-muted">
        {register ? t("welcome.haveAccount") : t("welcome.newHere")}{" "}
        <button
          type="button"
          className="font-semibold text-accent-ink hover:underline"
          onClick={f.toggleMode}
        >
          {register ? t("welcome.signInLink") : t("welcome.createAccountLink")}
        </button>
      </span>
    </form>
  );
}
