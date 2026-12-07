import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Icon } from "@/components/Icon";

function Group({ heading, children }: { readonly heading: string; readonly children: ReactNode }) {
  return (
    <div className="mt-4 first:mt-0">
      <div className="text-[11px] font-semibold tracking-[0.08em] text-muted uppercase">{heading}</div>
      <ul className="m-0 mt-2 list-none border-t border-line p-0">{children}</ul>
    </div>
  );
}

function Line({ children }: { readonly children: ReactNode }) {
  return <li className="border-b border-line py-2 text-[13px] leading-normal text-pretty">{children}</li>;
}

/**
 * The full disclosure, split by level: the shared base once, then what Full adds, then what
 * is true either way. Every line here has to stay true of `diagnostics/faro.ts`.
 */
export function ConsentDetail({
  onBack,
  backLabel,
}: {
  readonly onBack?: () => void;
  readonly backLabel?: string;
}) {
  const { t } = useTranslation();

  return (
    <div>
      <Group heading={t("diagnostics.detail.anonymousHeading")}>
        <Line>{t("diagnostics.detail.anonymous1")}</Line>
        <Line>{t("diagnostics.detail.anonymous2")}</Line>
        <Line>{t("diagnostics.detail.anonymous3")}</Line>
        <Line>{t("diagnostics.detail.anonymous4")}</Line>
      </Group>

      <Group heading={t("diagnostics.detail.fullHeading")}>
        <Line>{t("diagnostics.detail.full1")}</Line>
        <Line>{t("diagnostics.detail.full2")}</Line>
        <Line>{t("diagnostics.detail.full3")}</Line>
      </Group>

      <Group heading={t("diagnostics.detail.eitherHeading")}>
        <Line>{t("diagnostics.detail.either1")}</Line>
        <Line>{t("diagnostics.detail.either2")}</Line>
        <Line>{t("diagnostics.detail.either3")}</Line>
      </Group>

      {onBack && (
        <button
          type="button"
          onClick={onBack}
          className="mt-4 inline-flex cursor-pointer items-center gap-1 text-[13px] font-semibold text-accent-ink"
        >
          <Icon name="chevLeft" size={15} />
          {backLabel ?? t("diagnostics.detail.back")}
        </button>
      )}
    </div>
  );
}
