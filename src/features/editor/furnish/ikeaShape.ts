import type { Shape } from "@/domain/catalogue";

/**
 * Which procedural shape stands in for an IKEA product that comes without a 3D model, guessed
 * from its product type ("3er-Sofa", "Bettgestell mit Schubladen", "Bookcase"). The backend may be
 * configured for German or English, so both are matched; German compounds are why these are
 * substring matches rather than whole words.
 *
 * Order matters: the first rule that matches wins, so specific types sit above the general ones
 * they contain ("Nachttisch" before "Tisch", "Kühlschrank" before "Schrank", "TV-Bank" before
 * "Bank"). A rule with `null` marks accessories that only mention furniture ("Bezug für Sofa",
 * "Tischleuchte"): those stay a plain box rather than turning into the thing they belong to.
 */
const RULES: readonly (readonly [Shape | null, RegExp])[] = [
  [null, /bezug|kissen|bettwäsche|bettdecke|tagesdecke|matratzenauflage|lattenrost|überwurf/],
  [null, /\bcover\b|cushion|bed ?linen|duvet|bedspread|throw|slatted|mattress pad|legs?\b|\bbein/],
  [null, /lampenschirm|lamp ?shade|griff|handle|\bknob|knopf/],
  ["mattress", /matratze|mattress/],
  [null, /handtuch|towel|vorhang|curtain|tischdecke|tischläufer|tablecloth|table runner/],

  ["tv", /^tv$|fernseher|\btelevision/],
  ["sideboard", /tv-bank|tv-möbel|tv-schrank|tv bench|tv unit|tv storage|tv-element/],

  ["floorLamp", /standleuchte|stehleuchte|bogenleuchte|floor ?lamp/],
  ["pendant", /hängeleuchte|pendelleuchte|pendant/],
  [null, /leuchte|lampe|\blamp/],

  ["fridge", /kühlschrank|kühl-\/gefrierschrank|gefrierschrank|fridge|refrigerator|freezer/],
  ["stove", /kochfeld|\bherd|backofen|\bhob\b|cooker|\bstove|\boven/],
  ["washbasin", /waschbecken|waschtisch|wash-?basin|vanity/],
  ["sink", /spüle|spülbecken|\bsink/],
  ["counter", /arbeitsplatte|unterschrank|worktop|countertop|base cabinet|kitchen island|kücheninsel/],
  ["toilet", /\bwc\b|toilette|toilet/],
  ["shower", /dusche|shower/],
  ["rug", /badematte|bath ?mat/],
  ["bathtub", /badewanne|\bbath ?tub|\bbath\b/],

  ["table", /couchtisch|sofatisch|coffee table|sofa table/],
  ["cornerSofa", /ecksofa|eckbettsofa|wohnlandschaft|corner sofa|u-shaped sofa/],
  ["sofa", /sofa|couch|recamiere|chaise ?longue|récamière|settee|loveseat/],
  ["armchair", /sessel|armchair|ohrensessel|recliner/],
  ["stool", /hocker|pouf|puff|stool/],
  ["chair", /stuhl|chair/],
  ["bench", /sitzbank|\bbank\b|bench/],

  ["sideboard", /nachttisch|nachtschrank|bedside/],
  ["bed", /bett|\bbed\b|bed frame|bunk|loft bed|daybed/],

  ["desk", /schreibtisch|\bdesk|arbeitstisch|computer ?tisch/],
  ["table", /tisch|table/],

  ["wardrobe", /kleiderschrank|wardrobe|garderobenschrank|hochschrank|high cabinet|tall cabinet/],
  ["shelf", /regal|bücherregal|bookcase|shelving|\bshelf|shelves|wall shelf/],
  [
    "sideboard",
    /kommode|sideboard|anrichte|schrank|vitrine|cabinet|chest of|drawers|dresser|cupboard|highboard|buffet/,
  ],

  ["rug", /teppich|\brug\b|läufer|runner|carpet/],
  ["plant", /pflanze|plant/],
];

const ROUND = /rund|round|oval|ø/;

/** The shape for a product type, or null when nothing fits and it should stay a box. */
export function shapeForIkea(typeName: string | null | undefined, measureText?: string | null): Shape | null {
  const type = typeName?.trim().toLowerCase();
  if (!type) return null;
  const rule = RULES.find(([, pattern]) => pattern.test(type));
  const shape = rule?.[0] ?? null;
  const round = ROUND.test(type) || ROUND.test(measureText?.toLowerCase() ?? "");
  if (shape === "table" && round) return "roundTable";
  if (shape === "rug" && round) return "roundRug";
  return shape;
}
