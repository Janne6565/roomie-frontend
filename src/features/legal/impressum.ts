import { OPERATOR, OPERATOR_ADDRESS_LINES } from "./operator";
import type { LegalDocument } from "./types";

/**
 * Provider identification under § 5 DDG, modelled on Rekordo's Impressum. "Art des Angebots"
 * states that Roomie is private and non-commercial: the reason there is no register or VAT
 * section, and the fact the privacy policy has to stay consistent with.
 */
export const IMPRESSUM: LegalDocument = {
  id: "impressum",
  effective: "2026-12-07",
  title: { de: "Impressum", en: "Impressum" },
  lede: {
    de: "Angaben gemäß § 5 DDG",
    en: "Provider identification under § 5 DDG (German Digital Services Act)",
  },
  summary: null,
  numbered: false,
  sections: [
    {
      id: "provider",
      heading: { de: "Anbieter", en: "Provider" },
      paragraphs: [{ de: OPERATOR_ADDRESS_LINES.join("\n"), en: OPERATOR_ADDRESS_LINES.join("\n") }],
    },
    {
      id: "contact",
      heading: { de: "Kontakt", en: "Contact" },
      paragraphs: [
        { de: `E-Mail: ${OPERATOR.email}`, en: `E-mail: ${OPERATOR.email}` },
        {
          de: "Eine Rufnummer wird nicht veröffentlicht. Anfragen per E-Mail werden zeitnah beantwortet.",
          en: "No telephone number is published. E-mail enquiries are answered promptly.",
        },
      ],
    },
    {
      id: "nature",
      heading: { de: "Art des Angebots", en: "Nature of the service" },
      paragraphs: [
        {
          de: "Roomie wird von einer Privatperson als nicht-kommerzielles Projekt betrieben. Der Dienst ist kostenlos, es werden keine Entgelte erhoben und keine Waren oder Leistungen verkauft. Eine gewerbliche Tätigkeit liegt dem Angebot nicht zugrunde; ein Handelsregistereintrag und eine Umsatzsteuer-Identifikationsnummer bestehen daher nicht.",
          en: "Roomie is run by a private individual as a non-commercial project. The service is free of charge; no fees are charged and no goods or services are sold. It is not operated as a business, and there is accordingly no commercial register entry and no VAT identification number.",
        },
      ],
    },
    {
      id: "editorial",
      heading: { de: "Verantwortlich für den Inhalt", en: "Responsible for the content" },
      paragraphs: [
        {
          de: `Nach § 18 Abs. 2 MStV: ${OPERATOR.name}, Anschrift wie oben.`,
          en: `Under § 18 (2) MStV: ${OPERATOR.name}, address as above.`,
        },
      ],
    },
    {
      id: "dispute",
      heading: { de: "Verbraucherstreitbeilegung", en: "Consumer dispute resolution" },
      paragraphs: [
        {
          de: "Wir sind nicht verpflichtet und nicht bereit, an einem Streitbeilegungsverfahren vor einer Verbraucherschlichtungsstelle teilzunehmen.",
          en: "We are neither obliged nor willing to take part in dispute resolution proceedings before a consumer arbitration body.",
        },
      ],
    },
    {
      id: "liability",
      heading: { de: "Haftung für Inhalte und Links", en: "Liability for content and links" },
      paragraphs: [
        {
          de: "Für eigene Inhalte sind wir nach den allgemeinen Gesetzen verantwortlich. Für verlinkte externe Seiten ist deren jeweiliger Anbieter verantwortlich; bei Bekanntwerden von Rechtsverstößen entfernen wir solche Links unverzüglich.",
          en: "We are responsible for our own content under the general laws. The respective provider is responsible for the content of linked external pages; where we learn of an infringement we remove such links without delay.",
        },
      ],
    },
    {
      id: "ikea",
      heading: { de: "IKEA-Produktdaten", en: "IKEA product data" },
      paragraphs: [
        {
          de: "Produktnamen, Bilder, Maße, Preise und 3D-Modelle im IKEA-Katalog stammen von www.ikea.com. Die Rechte daran liegen bei IKEA bzw. den jeweiligen Rechteinhabern. Roomie steht in keiner Verbindung zu IKEA und wird von IKEA weder unterstützt noch geprüft; Preise und Verfügbarkeit können abweichen.",
          en: "Product names, pictures, dimensions, prices and 3D models in the IKEA catalogue come from www.ikea.com. The rights in them remain with IKEA or the respective rights holders. Roomie is not affiliated with, endorsed or reviewed by IKEA; prices and availability may differ.",
        },
      ],
    },
    {
      id: "polypizza",
      heading: { de: "3D-Modelle von Poly Pizza", en: "3D models from Poly Pizza" },
      paragraphs: [
        {
          de: "Die Modelle im Poly-Pizza-Katalog stammen von poly.pizza und ihren jeweiligen Urhebern. Sie stehen unter CC0 oder CC BY (creativecommons.org). Urheber, Lizenz und ein Link zum Modell stehen beim platzierten Möbelstück und in der 3D-Ansicht. Roomie steht in keiner Verbindung zu Poly Pizza.",
          en: "The models in the Poly Pizza catalogue come from poly.pizza and their respective creators. They are licensed under CC0 or CC BY (creativecommons.org). The creator, licence and a link to the model are shown with the placed item and in the 3D view. Roomie is not affiliated with Poly Pizza.",
        },
      ],
    },
  ],
};
