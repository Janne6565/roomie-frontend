import "fake-indexeddb/auto";
import { AxiosError, type AxiosResponse } from "axios";
import { beforeEach, describe, expect, it, vi } from "vitest";
import * as api from "@/api/generated/apartments/apartments";
import type { ApartmentDto } from "@/api/generated/model";
import { EMPTY_PLAN } from "@/domain/types";
import { createApartment, savePlan } from "./apartments";
import { db } from "./db";
import { syncOnce } from "./sync";

vi.mock("@/api/generated/apartments/apartments", () => ({
  listApartments: vi.fn(),
  getApartment: vi.fn(),
  saveApartment: vi.fn(),
  deleteApartment: vi.fn(),
}));

const USER = "user-1";

function conflict(): AxiosError {
  return new AxiosError("conflict", "409", undefined, undefined, { status: 409, data: {} } as AxiosResponse);
}

const ME = { id: USER, name: "Alex Moreau" };
const ANNA = { id: "user-anna", name: "Anna Lindqvist" };

function notFound(): AxiosError {
  return new AxiosError("gone", "404", undefined, undefined, { status: 404, data: {} } as AxiosResponse);
}

function serverCopy(
  id: string,
  revision: number,
  clientUpdatedAt: number,
  name = "Server",
  extra: Partial<ApartmentDto> = {},
): ApartmentDto {
  return {
    id,
    name,
    icon: "house",
    roomHeight: 2.5,
    areaSquareMetres: 0,
    roomCount: 0,
    document: { ...EMPTY_PLAN } as unknown as ApartmentDto["document"],
    revision,
    deleted: false,
    clientUpdatedAt: new Date(clientUpdatedAt).toISOString(),
    updatedAt: new Date(clientUpdatedAt).toISOString(),
    role: "OWNER",
    owner: ME,
    updatedBy: ME,
    people: [ME],
    ...extra,
  };
}

/** A copy of Anna's apartment this account joined as `role`, already pulled at `revision`. */
async function sharedCopy(role: "editor" | "viewer", revision = 2) {
  const local = await createApartment({
    name: "Anna’s place",
    icon: "house",
    roomHeight: 2.5,
    syncEnabled: true,
    ownerId: USER,
  });
  await db.apartments.update(local.id, { revision, role, owner: ANNA, people: [ANNA, ME], dirty: false });
  return local;
}

describe("syncOnce", () => {
  beforeEach(async () => {
    vi.clearAllMocks();
    await db.apartments.clear();
    vi.mocked(api.listApartments).mockResolvedValue([]);
  });

  it("pushes a new synced apartment and leaves local-only ones alone", async () => {
    const synced = await createApartment({
      name: "A",
      icon: "house",
      roomHeight: 2.5,
      syncEnabled: true,
      ownerId: USER,
    });
    await createApartment({ name: "B", icon: "house", roomHeight: 2.5, syncEnabled: false, ownerId: null });
    vi.mocked(api.saveApartment).mockResolvedValue(serverCopy(synced.id, 1, Date.now(), "A"));

    const report = await syncOnce(USER);

    expect(report.pushed).toBe(1);
    expect(api.saveApartment).toHaveBeenCalledTimes(1);
    expect(vi.mocked(api.saveApartment).mock.calls[0]?.[1].baseRevision).toBeNull();
    const stored = await db.apartments.get(synced.id);
    expect(stored?.revision).toBe(1);
    expect(stored?.dirty).toBe(false);
  });

  it("takes the server copy when the other device edited later", async () => {
    const local = await createApartment({
      name: "Mine",
      icon: "house",
      roomHeight: 2.5,
      syncEnabled: true,
      ownerId: USER,
    });
    await db.apartments.update(local.id, { revision: 1, updatedAt: 1_000 });
    vi.mocked(api.saveApartment).mockRejectedValueOnce(conflict());
    vi.mocked(api.getApartment).mockResolvedValue(serverCopy(local.id, 2, 5_000, "Theirs"));

    const report = await syncOnce(USER);

    expect(report.conflicts).toBe(1);
    expect((await db.apartments.get(local.id))?.name).toBe("Theirs");
    expect(api.saveApartment).toHaveBeenCalledTimes(1);
  });

  it("overwrites the server when this device edited later", async () => {
    const local = await createApartment({
      name: "Mine",
      icon: "house",
      roomHeight: 2.5,
      syncEnabled: true,
      ownerId: USER,
    });
    await db.apartments.update(local.id, { revision: 1, updatedAt: 9_000 });
    vi.mocked(api.saveApartment)
      .mockRejectedValueOnce(conflict())
      .mockResolvedValueOnce(serverCopy(local.id, 3, 9_000, "Mine"));
    vi.mocked(api.getApartment).mockResolvedValue(serverCopy(local.id, 2, 5_000, "Theirs"));

    await syncOnce(USER);

    expect(vi.mocked(api.saveApartment).mock.calls[1]?.[1].baseRevision).toBe(2);
    const stored = await db.apartments.get(local.id);
    expect(stored?.name).toBe("Mine");
    expect(stored?.revision).toBe(3);
  });

  it("pulls apartments created on another device", async () => {
    vi.mocked(api.listApartments).mockResolvedValue([{ ...serverCopy("remote-1", 4, 1_000) }]);
    vi.mocked(api.getApartment).mockResolvedValue(serverCopy("remote-1", 4, 1_000, "Elsewhere"));

    expect((await syncOnce(USER)).pulled).toBe(1);
    expect((await db.apartments.get("remote-1"))?.name).toBe("Elsewhere");
  });

  it("keeps an edit made while the push was in flight dirty", async () => {
    const local = await createApartment({
      name: "A",
      icon: "house",
      roomHeight: 2.5,
      syncEnabled: true,
      ownerId: USER,
    });
    vi.mocked(api.saveApartment).mockImplementation(async () => {
      await savePlan(local.id, { ...EMPTY_PLAN, defaultFloor: "walnut" });
      return serverCopy(local.id, 1, Date.now());
    });

    await syncOnce(USER);

    expect((await db.apartments.get(local.id))?.dirty).toBe(true);
  });

  it("does not push another account's apartment", async () => {
    await createApartment({
      name: "A",
      icon: "house",
      roomHeight: 2.5,
      syncEnabled: true,
      ownerId: "someone-else",
    });
    await syncOnce(USER);
    expect(api.saveApartment).not.toHaveBeenCalled();
  });

  it("holds the conflict when someone else saved first", async () => {
    const local = await sharedCopy("editor");
    await savePlan(local.id, { ...EMPTY_PLAN, defaultFloor: "walnut" });
    vi.mocked(api.saveApartment).mockRejectedValueOnce(conflict());
    vi.mocked(api.getApartment).mockResolvedValue(
      serverCopy(local.id, 3, 1_000, "Anna’s place", { updatedBy: ANNA }),
    );

    const report = await syncOnce(USER);

    expect(report.held).toBe(1);
    const stored = await db.apartments.get(local.id);
    expect(stored?.conflict).toMatchObject({ revision: 3, by: ANNA });
    expect(stored?.plan.defaultFloor).toBe("walnut");
    expect(api.saveApartment).toHaveBeenCalledTimes(1);

    await syncOnce(USER);
    expect(api.saveApartment).toHaveBeenCalledTimes(1);
  });

  it("never pushes for a viewer", async () => {
    const local = await sharedCopy("viewer");
    await savePlan(local.id, EMPTY_PLAN);
    await syncOnce(USER);
    expect(api.saveApartment).not.toHaveBeenCalled();
  });

  it("marks a shared apartment as lost when it leaves the listing", async () => {
    const local = await sharedCopy("editor");
    await syncOnce(USER);
    expect((await db.apartments.get(local.id))?.lostAccess).toMatchObject({ kind: "removed", by: ANNA });
  });

  it("says who deleted a shared apartment instead of dropping it", async () => {
    const local = await sharedCopy("viewer");
    vi.mocked(api.listApartments).mockResolvedValue([
      serverCopy(local.id, 3, 1_000, "Anna’s place", {
        deleted: true,
        role: "VIEWER",
        owner: ANNA,
        updatedBy: ANNA,
      }),
    ]);
    await syncOnce(USER);
    expect((await db.apartments.get(local.id))?.lostAccess).toMatchObject({ kind: "deleted", by: ANNA });
  });

  it("treats a 404 on save to a shared apartment as removed", async () => {
    const local = await sharedCopy("editor");
    await savePlan(local.id, EMPTY_PLAN);
    vi.mocked(api.saveApartment).mockRejectedValueOnce(notFound());
    await syncOnce(USER);
    expect((await db.apartments.get(local.id))?.lostAccess?.kind).toBe("removed");
  });

  it("picks up a role change that did not bump the revision", async () => {
    const local = await sharedCopy("editor");
    vi.mocked(api.listApartments).mockResolvedValue([
      serverCopy(local.id, 2, 1_000, "Anna’s place", {
        role: "VIEWER",
        owner: ANNA,
        updatedBy: ANNA,
        people: [ANNA, ME],
      }),
    ]);
    await syncOnce(USER);
    const stored = await db.apartments.get(local.id);
    expect(stored?.role).toBe("viewer");
    expect(stored?.changedBy).toEqual(ANNA);
    expect(api.getApartment).not.toHaveBeenCalled();
  });

  it("announces a pulled change made by someone else", async () => {
    const local = await sharedCopy("editor");
    vi.mocked(api.listApartments).mockResolvedValue([
      serverCopy(local.id, 5, 1_000, "Anna’s place", { role: "EDITOR", owner: ANNA, updatedBy: ANNA }),
    ]);
    vi.mocked(api.getApartment).mockResolvedValue(
      serverCopy(local.id, 5, 1_000, "Anna’s place", { role: "EDITOR", owner: ANNA, updatedBy: ANNA }),
    );
    await syncOnce(USER);
    expect((await db.apartments.get(local.id))?.pulled?.by).toEqual(ANNA);
  });
});
