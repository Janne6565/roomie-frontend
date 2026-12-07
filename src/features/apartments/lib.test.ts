import { describe, expect, it } from "vitest";
import { EMPTY_PLAN } from "@/domain/types";
import type { LocalApartment } from "@/local/db";
import { copyName, filterApartments } from "./lib";

const apartment = (
  id: string,
  name: string,
  syncEnabled: boolean,
  updatedAt: number,
  deleted = false,
): LocalApartment => ({
  id,
  name,
  icon: "house",
  roomHeight: 2.5,
  plan: EMPTY_PLAN,
  areaSquareMetres: 0,
  roomCount: 0,
  createdAt: 0,
  updatedAt,
  syncEnabled,
  revision: null,
  dirty: false,
  deleted,
  ownerId: null,
});

describe("filterApartments", () => {
  const list = [
    apartment("a", "Kastanienallee", true, 3),
    apartment("b", "Studio", false, 5),
    apartment("c", "Gone", false, 9, true),
  ];

  it("hides tombstones and sorts by last edit", () => {
    expect(filterApartments(list, "all", "").map((a) => a.id)).toEqual(["b", "a"]);
  });

  it("filters by storage and by name", () => {
    expect(filterApartments(list, "synced", "").map((a) => a.id)).toEqual(["a"]);
    expect(filterApartments(list, "all", "kast").map((a) => a.id)).toEqual(["a"]);
  });

  it("lists apartments shared with me under Shared, and hides ones I lost access to", () => {
    const mine = apartment("m", "Mine", true, 1);
    const shared = { ...apartment("s", "Anna’s place", true, 2), role: "editor" as const };
    const lost = {
      ...apartment("l", "Gone for me", true, 3),
      role: "viewer" as const,
      lostAccess: { kind: "removed" as const, by: { id: "anna", name: "Anna" } },
    };
    expect(filterApartments([mine, shared, lost], "shared", "").map((a) => a.id)).toEqual(["s"]);
    expect(filterApartments([mine, shared, lost], "all", "").map((a) => a.id)).toEqual(["s", "m"]);
  });
});

describe("copyName", () => {
  const label = (n: number) => (n === 1 ? "copy" : `copy ${n}`);

  it("adds a copy suffix", () => {
    expect(copyName("Flat", ["Flat"], label)).toBe("Flat (copy)");
  });

  it("counts up when the name is taken", () => {
    expect(copyName("Flat", ["Flat", "Flat (copy)", "Flat (copy 2)"], label)).toBe("Flat (copy 3)");
  });

  it("copies of a copy count on from the original's name", () => {
    expect(copyName("Flat (copy)", ["Flat", "Flat (copy)"], label)).toBe("Flat (copy 2)");
    expect(copyName("Flat (copy 2)", ["Flat (copy)", "Flat (copy 2)"], label)).toBe("Flat (copy 3)");
  });
});
