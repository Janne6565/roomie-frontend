import { describe, expect, it } from "vitest";
import { resources } from "./resources";

const keys = (o: object, prefix = ""): string[] =>
  Object.entries(o).flatMap(([k, v]) =>
    typeof v === "string" ? [`${prefix}${k}`] : keys(v as object, `${prefix}${k}.`),
  );

describe("translations", () => {
  it("have the same keys in every language", () => {
    expect(keys(resources.de.common).sort()).toEqual(keys(resources.en.common).sort());
  });
  it("never use an em dash in user-facing copy", () => {
    for (const lang of Object.values(resources)) {
      const strings = JSON.stringify(lang.common);
      expect(strings).not.toContain("—");
    }
  });
});
