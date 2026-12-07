export type LegalLanguage = "de" | "en";

export type LegalText = Readonly<Record<LegalLanguage, string>>;

/** A paragraph may contain "\n": the page breaks those into lines, so an address stays an address. */
export interface LegalSection {
  readonly id: string;
  readonly heading: LegalText;
  readonly paragraphs: readonly LegalText[];
}

export interface LegalDocument {
  readonly id: "privacy" | "impressum";
  readonly effective: string;
  readonly title: LegalText;
  readonly lede: LegalText | null;
  readonly summary: LegalText | null;
  readonly numbered: boolean;
  readonly sections: readonly LegalSection[];
}
