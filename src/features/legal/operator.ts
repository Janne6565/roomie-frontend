/**
 * Who runs Roomie, in the form German law asks for it. The Impressum and the privacy policy both
 * read it from here, so they can never name two different people or addresses. The values match
 * Rekordo's Impressum (music-collector-shared/src/legal/operator.ts): same person, same provider.
 *
 * A natural person and nothing else: Roomie is run privately, not as a business, so the app's
 * name has no place between the name and the street.
 */
export const OPERATOR = {
  name: "Janne Keipert",
  street: "Marchlewskistraße 102",
  city: "10243 Berlin",
  country: "Deutschland",
  email: "jabbekeipert@gmail.com",
} as const;

export const OPERATOR_ADDRESS_LINES: readonly string[] = [
  OPERATOR.name,
  OPERATOR.street,
  OPERATOR.city,
  OPERATOR.country,
];

/** Art. 77 GDPR complaints go to the authority at the controller's seat, not the user's. */
export const SUPERVISORY_AUTHORITY =
  "Berliner Beauftragte für Datenschutz und Informationsfreiheit, Alt-Moabit 59–61, 10555 Berlin";
