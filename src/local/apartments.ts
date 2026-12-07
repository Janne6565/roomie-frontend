import { detectRooms, totalArea } from "@/domain/rooms";
import { EMPTY_PLAN, type Plan } from "@/domain/types";
import { db, type LocalApartment } from "./db";

export interface NewApartment {
  readonly name: string;
  readonly icon: string;
  readonly roomHeight: number;
  readonly syncEnabled: boolean;
  readonly ownerId: string | null;
}

export async function createApartment(input: NewApartment): Promise<LocalApartment> {
  const now = Date.now();
  const apartment: LocalApartment = {
    id: crypto.randomUUID(),
    ...input,
    plan: EMPTY_PLAN,
    areaSquareMetres: 0,
    roomCount: 0,
    createdAt: now,
    updatedAt: now,
    revision: null,
    dirty: input.syncEnabled,
    deleted: false,
  };
  await db.apartments.add(apartment);
  return apartment;
}

/** Saves an edited plan and the figures the dashboard shows without opening the plan. */
export async function savePlan(id: string, plan: Plan): Promise<void> {
  const rooms = detectRooms(plan);
  await edit(id, { plan, areaSquareMetres: Math.round(totalArea(rooms) * 10) / 10, roomCount: rooms.length });
}

export async function updateApartmentMeta(
  id: string,
  patch: Partial<Pick<LocalApartment, "name" | "icon" | "roomHeight">>,
): Promise<void> {
  await edit(id, patch);
}

/**
 * Every local edit moves `updatedAt` strictly forward: the sync engine tells "changed while the
 * push was in flight" apart by comparing it, so two edits in one millisecond must still differ.
 */
async function edit(id: string, patch: Partial<LocalApartment>): Promise<void> {
  await db.transaction("rw", db.apartments, async () => {
    const current = await db.apartments.get(id);
    if (!current) return;
    await db.apartments.update(id, {
      ...patch,
      updatedAt: Math.max(Date.now(), current.updatedAt + 1),
      dirty: true,
    });
  });
}

export async function setSyncEnabled(id: string, enabled: boolean, ownerId: string | null): Promise<void> {
  await db.apartments.update(
    id,
    enabled ? { syncEnabled: true, ownerId, dirty: true } : { syncEnabled: false, revision: null },
  );
}

/**
 * A new apartment with the source's plan, furniture and traced image. It starts as the user's
 * own: sharing, conflicts and the server revision stay with the original, so a synced copy is
 * created on the server by the next push like any new apartment.
 */
export async function duplicateApartment(
  source: LocalApartment,
  copy: { readonly name: string; readonly syncEnabled: boolean; readonly ownerId: string | null },
): Promise<LocalApartment> {
  const now = Date.now();
  const apartment: LocalApartment = {
    id: crypto.randomUUID(),
    name: copy.name,
    icon: source.icon,
    roomHeight: source.roomHeight,
    plan: source.plan,
    areaSquareMetres: source.areaSquareMetres,
    roomCount: source.roomCount,
    createdAt: now,
    updatedAt: now,
    syncEnabled: copy.syncEnabled,
    revision: null,
    dirty: copy.syncEnabled,
    deleted: false,
    ownerId: copy.ownerId,
  };
  await db.transaction("rw", db.apartments, db.underlays, async () => {
    await db.apartments.add(apartment);
    const underlay = await db.underlays.get(source.id);
    if (underlay) await db.underlays.add({ apartmentId: apartment.id, blob: underlay.blob });
  });
  return apartment;
}

/** Local-only apartments go at once; synced ones become tombstones until the server knows. */
export async function deleteApartment(apartment: LocalApartment): Promise<void> {
  await db.underlays.delete(apartment.id);
  if (apartment.syncEnabled && apartment.revision !== null) {
    await db.apartments.update(apartment.id, { deleted: true, dirty: true, updatedAt: Date.now() });
  } else {
    await db.apartments.delete(apartment.id);
  }
}
