import { isAxiosError } from "axios";
import {
  deleteApartment as deleteRemote,
  getApartment,
  listApartments,
  saveApartment,
} from "@/api/generated/apartments/apartments";
import type { ApartmentDto, ApartmentSummaryDto } from "@/api/generated/model";
import { EMPTY_PLAN, type Plan } from "@/domain/types";
import { roleOf } from "./access";
import { type AccessRole, db, type LocalApartment, type Person } from "./db";

export interface SyncReport {
  readonly pushed: number;
  readonly pulled: number;
  /** Conflicts between this account's own devices, settled by edit time. */
  readonly conflicts: number;
  /** Someone else saved first; held until the user picks a version. */
  readonly held: number;
}

/**
 * One sync round for the signed-in user. Push first, so a fresh edit is never overwritten by the
 * pull that follows; then pull everything newer than what we hold.
 *
 * Conflicts between the user's own devices resolve last-writer-wins on the time the edit was made
 * on its device: an offline laptop that comes back with an older edit loses to the phone that
 * edited later. When someone else saved first, nothing is decided here: the apartment holds a
 * conflict and stops pushing until the user keeps theirs or takes the other version.
 */
export async function syncOnce(userId: string): Promise<SyncReport> {
  let pushed = 0;
  let conflicts = 0;
  let held = 0;
  const pending = await db.apartments
    .filter(
      (a) =>
        a.syncEnabled &&
        a.dirty &&
        (a.ownerId === null || a.ownerId === userId) &&
        !a.conflict &&
        !a.lostAccess &&
        roleOf(a) !== "viewer",
    )
    .toArray();
  for (const local of pending) {
    const result = await push(local, userId);
    if (result === "pushed") pushed++;
    if (result === "conflict") conflicts++;
    if (result === "held") held++;
  }

  let pulled = 0;
  const remote = await listApartments();
  for (const summary of remote) {
    const local = await db.apartments.get(summary.id);
    if (summary.deleted) {
      if (!local) continue;
      if (summary.role !== "OWNER") await loseAccess(local, "deleted", summary.updatedBy ?? summary.owner);
      else if (!local.dirty) await db.apartments.delete(summary.id);
      continue;
    }
    if (local && (local.dirty || (local.revision !== null && local.revision >= summary.revision))) {
      await refreshAccess(local, summary);
      continue;
    }
    await storeServerCopy(await getApartment(summary.id), userId);
    pulled++;
  }

  // A shared apartment that left the listing means the owner removed this account.
  const listed = new Set(remote.map((s) => s.id));
  const gone = await db.apartments
    .filter(
      (a) =>
        a.syncEnabled &&
        a.ownerId === userId &&
        roleOf(a) !== "owner" &&
        a.revision !== null &&
        !a.lostAccess &&
        !listed.has(a.id),
    )
    .toArray();
  for (const local of gone) await loseAccess(local, "removed", local.owner ?? null);
  return { pushed, pulled, conflicts, held };
}

async function push(
  local: LocalApartment,
  userId: string,
): Promise<"pushed" | "conflict" | "held" | "dropped"> {
  if (local.deleted) {
    try {
      await deleteRemote(local.id);
    } catch (error) {
      if (!isStatus(error, 404) && !isStatus(error, 403)) throw error;
    }
    await db.apartments.delete(local.id);
    return "pushed";
  }
  try {
    const saved = await saveApartment(local.id, body(local, local.revision));
    await markPushed(local, saved, userId);
    return "pushed";
  } catch (error) {
    if (isStatus(error, 404) && roleOf(local) !== "owner") {
      await loseAccess(local, "removed", local.owner ?? null);
      return "dropped";
    }
    if (isStatus(error, 403)) {
      // Made a viewer since the last pull: their copy wins, the edit cannot be saved.
      await storeServerCopy(await getApartment(local.id), userId);
      return "dropped";
    }
    if (!isStatus(error, 409)) throw error;
    const server = await getApartment(local.id);
    if (server.deleted) {
      if (roleOf(local) !== "owner") await loseAccess(local, "deleted", server.updatedBy ?? server.owner);
      else await db.apartments.delete(local.id);
      return "conflict";
    }
    if (server.updatedBy && server.updatedBy.id !== userId) {
      await db.apartments.update(local.id, {
        ...access(server),
        conflict: { revision: server.revision, by: server.updatedBy, at: Date.parse(server.updatedAt) },
      });
      return "held";
    }
    if (Date.parse(server.clientUpdatedAt) > local.updatedAt) {
      // This account's other device edited later: take it.
      await storeServerCopy(server, userId);
      return "conflict";
    }
    const saved = await saveApartment(local.id, body(local, server.revision));
    await markPushed(local, saved, userId);
    return "conflict";
  }
}

/** Only clears `dirty` when nothing changed locally while the request was in flight. */
async function markPushed(sent: LocalApartment, saved: ApartmentDto, userId: string): Promise<void> {
  await db.transaction("rw", db.apartments, async () => {
    const current = await db.apartments.get(sent.id);
    if (!current) return;
    await db.apartments.update(sent.id, {
      ...access(saved),
      revision: saved.revision,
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

/** Replaces the local copy with the server's. An open editor reloads when `pulled` changes. */
export async function storeServerCopy(server: ApartmentDto, userId: string, announce = true): Promise<void> {
  const existing = await db.apartments.get(server.id);
  const plan = { ...EMPTY_PLAN, ...(server.document as Partial<Plan>) } as Plan;
  const byOther = server.updatedBy && server.updatedBy.id !== userId ? server.updatedBy : null;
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
    ...access(server),
    conflict: null,
    lostAccess: null,
    pulled: { at: Date.now(), by: announce && existing ? byOther : null },
  });
}

function access(dto: ApartmentDto | ApartmentSummaryDto) {
  return {
    role: dto.role.toLowerCase() as AccessRole,
    owner: dto.owner,
    people: dto.people,
    changedBy: dto.updatedBy ?? null,
    changedAt: Date.parse(dto.updatedAt),
  };
}

/** Roles and members change without a new revision; keep the list's badges current. */
async function refreshAccess(local: LocalApartment, summary: ApartmentSummaryDto): Promise<void> {
  const next = access(summary);
  // changedBy/changedAt describe the server's latest revision; only take them when we hold it.
  const describesOurs = local.revision === summary.revision;
  const patch = {
    role: next.role,
    owner: next.owner,
    people: next.people,
    lostAccess: null,
    ...(describesOurs ? { changedBy: next.changedBy, changedAt: next.changedAt } : {}),
  };
  const current = {
    role: local.role,
    owner: local.owner,
    people: local.people,
    lostAccess: local.lostAccess ?? null,
    ...(describesOurs ? { changedBy: local.changedBy ?? null, changedAt: local.changedAt } : {}),
  };
  if (JSON.stringify(current) === JSON.stringify(patch)) return;
  await db.apartments.update(local.id, patch);
}

async function loseAccess(local: LocalApartment, kind: "removed" | "deleted", by: Person | null | undefined) {
  if (local.lostAccess?.kind === kind) return;
  await db.apartments.update(local.id, { lostAccess: { kind, by: by ?? { id: "", name: "" } } });
}

function isStatus(error: unknown, status: number): boolean {
  return isAxiosError(error) && error.response?.status === status;
}
