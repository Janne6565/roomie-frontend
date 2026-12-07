import "fake-indexeddb/auto";
import { beforeEach, describe, expect, it } from "vitest";
import { EMPTY_PLAN } from "@/domain/types";
import { createApartment, duplicateApartment } from "./apartments";
import { db, type LocalApartment } from "./db";

const plan = { ...EMPTY_PLAN, corners: [{ id: "c1", x: 1, y: 2 }] } as typeof EMPTY_PLAN;

beforeEach(async () => {
  await db.apartments.clear();
  await db.underlays.clear();
});

async function sharedSource(): Promise<LocalApartment> {
  const made = await createApartment({
    name: "Flat",
    icon: "key",
    roomHeight: 2.7,
    syncEnabled: true,
    ownerId: "me",
  });
  await db.apartments.update(made.id, {
    plan,
    areaSquareMetres: 42,
    roomCount: 2,
    revision: 7,
    dirty: false,
    role: "editor",
    owner: { id: "anna", name: "Anna" },
    people: [{ id: "anna", name: "Anna" }],
    conflict: { revision: 8, by: { id: "anna", name: "Anna" }, at: 1 },
  });
  return (await db.apartments.get(made.id)) as LocalApartment;
}

describe("duplicateApartment", () => {
  it("copies the plan and figures into a new apartment of the user's own", async () => {
    const source = await sharedSource();
    const copy = await duplicateApartment(source, { name: "Flat (copy)", syncEnabled: true, ownerId: "me" });
    const stored = await db.apartments.get(copy.id);
    expect(copy.id).not.toBe(source.id);
    expect(stored).toMatchObject({
      name: "Flat (copy)",
      icon: "key",
      roomHeight: 2.7,
      plan,
      areaSquareMetres: 42,
      roomCount: 2,
      syncEnabled: true,
      revision: null,
      dirty: true,
      ownerId: "me",
    });
    expect(stored?.role).toBeUndefined();
    expect(stored?.people).toBeUndefined();
    expect(stored?.conflict).toBeUndefined();
    expect((await db.apartments.get(source.id))?.revision).toBe(7);
  });

  it("copies the traced image along", async () => {
    const source = await sharedSource();
    const blob = new Blob(["png"]);
    await db.underlays.add({ apartmentId: source.id, blob });
    const copy = await duplicateApartment(source, { name: "Copy", syncEnabled: false, ownerId: null });
    expect(await db.underlays.get(copy.id)).toBeDefined();
    expect(await db.underlays.get(source.id)).toBeDefined();
  });

  it("a local-only copy is not marked for pushing", async () => {
    const source = await sharedSource();
    const copy = await duplicateApartment(source, { name: "Copy", syncEnabled: false, ownerId: null });
    expect(copy.dirty).toBe(false);
    expect(copy.revision).toBeNull();
  });
});
