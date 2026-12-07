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
