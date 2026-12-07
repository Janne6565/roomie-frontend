import { isAxiosError } from "axios";
import {
  deleteApartment as deleteRemote,
  getApartment,
  listApartments,
  saveApartment,
} from "@/api/generated/apartments/apartments";
import type { ApartmentDto } from "@/api/generated/model";
import { EMPTY_PLAN, type Plan } from "@/domain/types";
import { db, type LocalApartment } from "./db";

export interface SyncReport {
  readonly pushed: number;
  readonly pulled: number;
  readonly conflicts: number;
}

/**
 * One sync round for the signed-in user. Push first, so a fresh edit is never overwritten by the
 * pull that follows; then pull everything newer than what we hold.
 *
 * Conflicts (the server moved on since our base revision) resolve last-writer-wins on the time
 * the edit was made on its device, not when it reached the server: an offline laptop that comes
 * back with an older edit loses to the phone that edited later.
 */
export async function syncOnce(userId: string): Promise<SyncReport> {
  let pushed = 0;
  let conflicts = 0;
  const pending = await db.apartments
    .filter((a) => a.syncEnabled && a.dirty && (a.ownerId === null || a.ownerId === userId))
    .toArray();
  for (const local of pending) {
    const result = await push(local, userId);
    if (result === "pushed") pushed++;
    if (result === "conflict") conflicts++;
  }

  let pulled = 0;
  const remote = await listApartments();
  for (const summary of remote) {
    const local = await db.apartments.get(summary.id);
    if (local?.dirty) continue;
    if (local && local.revision !== null && local.revision >= summary.revision) continue;
    if (summary.deleted) {
      if (local) await db.apartments.delete(summary.id);
      continue;
    }
    await store(await getApartment(summary.id), userId);
    pulled++;
  }
  return { pushed, pulled, conflicts };
}

async function push(local: LocalApartment, userId: string): Promise<"pushed" | "conflict" | "dropped"> {
  if (local.deleted) {
    try {
      await deleteRemote(local.id);
    } catch (error) {
      if (!isStatus(error, 404)) throw error;
    }
    await db.apartments.delete(local.id);
    return "pushed";
  }
  try {
    const saved = await saveApartment(local.id, body(local, local.revision));
    await markPushed(local, saved.revision, userId);
    return "pushed";
  } catch (error) {
    if (!isStatus(error, 409)) throw error;
    const server = await getApartment(local.id);
    if (server.deleted || Date.parse(server.clientUpdatedAt) > local.updatedAt) {
      // The other device's edit is newer: take it.
      if (server.deleted) await db.apartments.delete(local.id);
      else await store(server, userId);
      return "conflict";
    }
    const saved = await saveApartment(local.id, body(local, server.revision));
    await markPushed(local, saved.revision, userId);
    return "conflict";
  }
}

/** Only clears `dirty` when nothing changed locally while the request was in flight. */
async function markPushed(sent: LocalApartment, revision: number, userId: string): Promise<void> {
  await db.transaction("rw", db.apartments, async () => {
    const current = await db.apartments.get(sent.id);
    if (!current) return;
    await db.apartments.update(sent.id, {
      revision,
      ownerId: userId,
      dirty: current.updatedAt !== sent.updatedAt,
    });
  });
}

function body(local: LocalApartment, baseRevision: number | null) {
  return {
    name: local.name,
    icon: local.icon,
    roomHeight: local.roomHeight,
    areaSquareMetres: local.areaSquareMetres,
    roomCount: local.roomCount,
    document: local.plan as unknown as Record<string, unknown>,
    baseRevision,
    clientUpdatedAt: new Date(local.updatedAt).toISOString(),
  };
}

async function store(server: ApartmentDto, userId: string): Promise<void> {
  const existing = await db.apartments.get(server.id);
  const plan = { ...EMPTY_PLAN, ...(server.document as Partial<Plan>) } as Plan;
  await db.apartments.put({
    id: server.id,
    name: server.name,
    icon: server.icon,
    roomHeight: server.roomHeight,
    plan,
    areaSquareMetres: server.areaSquareMetres,
    roomCount: server.roomCount,
    createdAt: existing?.createdAt ?? Date.parse(server.updatedAt),
    updatedAt: Date.parse(server.clientUpdatedAt),
    syncEnabled: true,
    revision: server.revision,
    dirty: false,
    deleted: false,
    ownerId: userId,
  });
}

function isStatus(error: unknown, status: number): boolean {
  return isAxiosError(error) && error.response?.status === status;
}
