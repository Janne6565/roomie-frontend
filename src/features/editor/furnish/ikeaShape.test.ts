import { describe, expect, it } from "vitest";
import { shapeForIkea } from "./ikeaShape";

describe("shapeForIkea", () => {
  it.each([
    ["3er-Sofa", "sofa"],
    ["Bettsofa", "sofa"],
    ["Ecksofa, 4-sitzig", "cornerSofa"],
    ["Sessel", "armchair"],
    ["Schreibtischstuhl", "chair"],
    ["Hocker", "stool"],
    ["Bettgestell mit Schubladen", "bed"],
    ["Nachttisch", "sideboard"],
    ["Schreibtisch", "desk"],
    ["Couchtisch", "table"],
    ["Tisch, rund", "roundTable"],
    ["Bücherregal", "shelf"],
    ["Kleiderschrank", "wardrobe"],
    ["Kommode mit 6 Schubladen", "sideboard"],
    ["TV-Bank", "sideboard"],
    ["Kühlschrank", "fridge"],
    ["Waschbeckenunterschrank", "washbasin"],
    ["Teppich Kurzflor", "rug"],
    ["Standleuchte", "floorLamp"],
    ["Hängeleuchte", "pendant"],
    ["Topfpflanze", "plant"],
    ["3-seat sofa", "sofa"],
    ["Armchair", "armchair"],
    ["Bed frame", "bed"],
    ["Bedside table", "sideboard"],
    ["Bookcase", "shelf"],
    ["Chest of 3 drawers", "sideboard"],
    ["Rug, low pile", "rug"],
    ["Federkernmatratze", "mattress"],
    ["Foam mattress", "mattress"],
  ])("%s → %s", (type, shape) => {
    expect(shapeForIkea(type)).toBe(shape);
  });

  it.each([
    "Bezug für 3er-Sofa",
    "Kissen",
    "Tischleuchte",
    "Matratzenauflage",
    "Lattenrost",
    "Sofa cover",
    "Tischdecke",
    "Vase",
    "",
  ])("keeps %s a box", (type) => {
    expect(shapeForIkea(type)).toBeNull();
  });

  it("reads a diameter as round", () => {
    expect(shapeForIkea("Teppich", "Ø150 cm")).toBe("roundRug");
  });
});
