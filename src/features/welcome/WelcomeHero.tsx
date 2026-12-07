import { useTranslation } from "react-i18next";
import { Icon, type IconName } from "@/components/Icon";
import planIllustration from "./planIllustration.svg?raw";

const FEATURES: readonly {
  icon: IconName;
  title: "drawTitle" | "furnishTitle" | "walkTitle";
  body: "drawBody" | "furnishBody" | "walkBody";
}[] = [
  { icon: "wall", title: "drawTitle", body: "drawBody" },
  { icon: "sofa", title: "furnishTitle", body: "furnishBody" },
  { icon: "person", title: "walkTitle", body: "walkBody" },
];

/** The large plan card with the dollhouse inset and the three feature tiles. */
export function WelcomeHero() {
  const { t } = useTranslation();
  return (
    <div className="relative flex min-h-[520px] flex-1 items-center justify-center overflow-hidden rounded-[28px] bg-surface px-12 pt-10 pb-[120px] shadow-card max-lg:pb-[260px] max-sm:px-4">
      {/* Static artwork from the design hand-off; its colours follow the theme tokens. */}
      <div
        className="size-full min-h-[380px] max-w-[720px] [&>svg]:size-full"
        // biome-ignore lint/security/noDangerouslySetInnerHtml: our own bundled SVG, no user input
        dangerouslySetInnerHTML={{ __html: planIllustration }}
      />
      <div className="absolute top-7 right-7 h-[190px] w-[300px] overflow-hidden rounded-[18px] bg-[#F3F0EA] shadow-pop max-md:hidden">
        <img
          src="/welcome-dollhouse.svg"
          alt={t("welcome.dollhouseAlt")}
          className="size-full object-contain"
        />
        <span className="absolute top-3 left-3 flex items-center gap-1.5 rounded-full bg-white/90 px-2.5 py-[5px] text-xs font-semibold text-[#1D1C1A]">
          <Icon name="cube" size={14} strokeWidth={2} />
          {t("welcome.walkBadge")}
        </span>
      </div>
      <div className="absolute right-7 bottom-7 left-7 grid grid-cols-3 gap-3 max-lg:grid-cols-1">
        {FEATURES.map((f) => (
          <div
            key={f.title}
            className="flex items-start gap-3 rounded-2xl border border-line bg-surface2 px-4 py-3.5"
          >
            <span className="flex size-[34px] shrink-0 items-center justify-center rounded-[10px] bg-accent-soft text-accent-ink">
              <Icon name={f.icon} size={18} />
            </span>
            <span className="flex flex-col gap-0.5">
              <span className="text-sm font-semibold">{t(`welcome.features.${f.title}`)}</span>
              <span className="text-[13px] leading-[1.4] text-muted">{t(`welcome.features.${f.body}`)}</span>
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
