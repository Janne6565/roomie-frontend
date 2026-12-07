import { Link } from "@tanstack/react-router";
import { useTranslation } from "react-i18next";
import { Icon } from "@/components/Icon";
import { Logo } from "@/components/Logo";
import { LegalLinks } from "./LegalLinks";
import type { LegalDocument, LegalLanguage, LegalSection } from "./types";
import { useLegalPageLogic } from "./useLegalPageLogic";

export function LegalPage({ id }: { readonly id: LegalDocument["id"] }) {
  const { t } = useTranslation();
  const { document, language } = useLegalPageLogic(id);
  return (
    <div className="min-h-full bg-bg px-6 py-10 max-sm:px-4">
      <article className="mx-auto flex max-w-[720px] flex-col gap-6">
        <header className="flex items-center justify-between">
          <Logo />
          <Link to="/" className="flex items-center gap-1.5 text-[13px] font-medium text-accent-ink">
            <Icon name="chevLeft" size={16} />
            {t("legal.back")}
          </Link>
        </header>
        <div className="flex flex-col gap-2">
          <h1 className="m-0 text-[32px] leading-tight font-bold tracking-[-0.02em]">
            {document.title[language]}
          </h1>
          {document.lede && <p className="m-0 text-sm text-ink2">{document.lede[language]}</p>}
          <p className="m-0 text-[13px] text-muted">{t("legal.effective", { date: document.effective })}</p>
        </div>
        {document.summary && (
          <p className="m-0 rounded-[14px] border border-line bg-surface px-4 py-3.5 text-sm leading-relaxed text-ink2">
            {document.summary[language]}
          </p>
        )}
        {document.sections.map((section, index) => (
          <Section
            key={section.id}
            section={section}
            number={document.numbered ? index + 1 : null}
            language={language}
          />
        ))}
        <LegalLinks />
      </article>
    </div>
  );
}

interface SectionProps {
  readonly section: LegalSection;
  readonly number: number | null;
  readonly language: LegalLanguage;
}

function Section({ section, number, language }: SectionProps) {
  return (
    <section id={section.id} className="flex flex-col gap-2.5">
      <h2 className="m-0 text-lg font-semibold">
        {number !== null && `${number}. `}
        {section.heading[language]}
      </h2>
      {section.paragraphs.map((paragraph) => (
        <p
          key={paragraph.en.slice(0, 40)}
          className="m-0 text-sm leading-relaxed whitespace-pre-line text-ink2"
        >
          {paragraph[language]}
        </p>
      ))}
    </section>
  );
}
