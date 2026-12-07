import Dexie, { type EntityTable } from "dexie";
import type { Plan } from "@/domain/types";

/**
 * Everything the user makes lives here first. An apartment with `syncEnabled` is also pushed to
 * the account; `dirty` marks local changes the server has not acknowledged yet.
 */
export interface LocalApartment {
  readonly id: string;
  readonly name: string;
  readonly icon: string;
  readonly roomHeight: number;
  readonly plan: Plan;
  readonly areaSquareMetres: number;
  readonly roomCount: number;
  readonly createdAt: number;
  readonly updatedAt: number;
  readonly syncEnabled: boolean;
  /** Server revision this copy is based on; null until first pushed. */
  readonly revision: number | null;
  readonly dirty: boolean;
  /** Deleted locally, kept until the server has the tombstone. */
  readonly deleted: boolean;
  /** Which account the synced copy belongs to; another sign-in must not push it elsewhere. */
  readonly ownerId: string | null;
  /** Sharing, as the server last reported it; all absent for an apartment nobody shared. */
  readonly role?: AccessRole;
  readonly owner?: Person;
  /** Everyone with access, owner first. */
  readonly people?: readonly Person[];
  /** Who made the server's latest version, and when it reached the server. */
  readonly changedBy?: Person | null;
  readonly changedAt?: number;
  readonly conflict?: HeldConflict | null;
  readonly lostAccess?: LostAccess | null;
  /** Set when a pull replaced the plan, so an open editor reloads it; `by` is set for someone else's change. */
  readonly pulled?: { readonly at: number; readonly by: Person | null } | null;
}

/** What the signed-in account may do with a synced apartment. Absent means it is the user's own. */
export type AccessRole = "owner" | "editor" | "viewer";

export interface Person {
  readonly id: string;
  readonly name: string;
}

/** Someone else saved while this device had unsaved changes; pushing waits for the user. */
export interface HeldConflict {
  /** The server revision that holds their version. */
  readonly revision: number;
  readonly by: Person;
  readonly at: number;
}

/** The owner removed this account or deleted the apartment. The copy stays until the user decides. */
export interface LostAccess {
  readonly kind: "removed" | "deleted";
  readonly by: Person;
}

/** The traced floor-plan image. Never synced: it can be large and may show a real address. */
export interface LocalUnderlayImage {
  readonly apartmentId: string;
  readonly blob: Blob;
}

class RoomieDb extends Dexie {
  apartments!: EntityTable<LocalApartment, "id">;
  underlays!: EntityTable<LocalUnderlayImage, "apartmentId">;

  constructor() {
    super("roomie");
    this.version(1).stores({
      apartments: "id, updatedAt, syncEnabled, dirty",
      underlays: "apartmentId",
    });
  }
}

export const db = new RoomieDb();
