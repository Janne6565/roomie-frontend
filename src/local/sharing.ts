import { getApartment } from "@/api/generated/apartments/apartments";
import { removeMember } from "@/api/generated/sharing/sharing";
import { EMPTY_PLAN, type Plan } from "@/domain/types";
import { db, type LocalApartment } from "./db";
import { storeServerCopy } from "./sync";

/**
 * A private, local-only copy of a shared apartment as this device holds it, underlay included.
 * Used when access ends and for "use theirs, keep mine as a copy".
 */
export async function keepPrivateCopy(source: LocalApartment, name: string, plan?: Plan): Promise<string> {
  const id = crypto.randomUUID();
  const now = Date.now();
  await db.transaction("rw", db.apartments, db.underlays, async () => {
    await db.apartments.add({
      id,
      name,
      icon: source.icon,
      roomHeight: source.roomHeight,
      plan: plan ?? source.plan,
      areaSquareMetres: source.areaSquareMetres,
      roomCount: source.roomCount,
      createdAt: now,
      updatedAt: now,
      syncEnabled: false,
      revision: null,
      dirty: false,
      deleted: false,
      ownerId: null,
    });
    const underlay = await db.underlays.get(source.id);
    if (underlay) await db.underlays.put({ apartmentId: id, blob: underlay.blob });
  });
  return id;
}

/** Drops a shared apartment from this device only; the server copy is someone else's. */
export async function forgetShared(id: string): Promise<void> {
  await db.transaction("rw", db.apartments, db.underlays, async () => {
    await db.apartments.delete(id);
    await db.underlays.delete(id);
  });
}

export async function leaveApartment(apartment: LocalApartment, userId: string): Promise<void> {
  await removeMember(apartment.id, userId);
  await forgetShared(apartment.id);
}

/** Saves this device's version over theirs: the next sync round pushes it on top of their revision. */
export async function keepMine(id: string): Promise<void> {
  await db.transaction("rw", db.apartments, async () => {
    const current = await db.apartments.get(id);
    if (!current?.conflict) return;
    await db.apartments.update(id, { revision: current.conflict.revision, conflict: null, dirty: true });
  });
}

export async function useTheirs(id: string, userId: string): Promise<void> {
  await storeServerCopy(await getApartment(id), userId, false);
}

export async function fetchTheirs(id: string): Promise<Plan> {
  const server = await getApartment(id);
  return { ...EMPTY_PLAN, ...(server.document as Partial<Plan>) } as Plan;
}
