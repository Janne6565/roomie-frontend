import type { Shape } from "./catalogue";

/**
 * The apartment plan. Units are metres, x to the right, y downwards (screen orientation); the
 * 3D scene maps plan y onto world z. This is the document that syncs: keep it plain JSON.
 */
export interface Corner {
  readonly id: string;
  readonly x: number;
  readonly y: number;
}

export interface Wall {
  readonly id: string;
  readonly a: string;
  readonly b: string;
  /** Metres. */
  readonly thickness: number;
  /** Metres; null follows the apartment's room height. */
  readonly height: number | null;
  /**
   * Signed sagitta in metres: how far the middle of the wall sits from the straight chord. 0 is a
   * straight wall. Positive bends towards the chord's left normal (-dy, dx).
   */
  readonly bulge: number;
  readonly exterior: boolean;
  /** Area mode keeps a locked wall at exactly this length while it rescales the rest. */
  readonly lockedLength: number | null;
}

export type OpeningKind = "door" | "window" | "opening";

export interface Opening {
  readonly id: string;
  readonly wallId: string;
  readonly kind: OpeningKind;
  /** Centre of the opening along the wall, 0 at corner a and 1 at corner b. */
  readonly t: number;
  readonly width: number;
  readonly height: number;
  /** Height of the bottom edge above the floor; 0 for doors. */
  readonly sill: number;
  /** Door hinge side and swing; ignored for windows and plain openings. */
  readonly hinge: "a" | "b";
  readonly swing: "left" | "right";
}

export type ItemSource = "generic" | "ikea" | "polypizza";

/** Who made a downloaded model and under which licence; shown wherever the model is. */
export interface ItemCredit {
  /** Ready-worded attribution, e.g. "\"Couch\" by CMHT Oculus, https://poly.pizza/m/…". */
  readonly text: string;
  readonly creator: string;
  /** "CC0" or "CC-BY". */
  readonly licence: string;
  /** The model's page at its source. */
  readonly url: string;
}

export interface Item {
  readonly id: string;
  readonly source: ItemSource;
  /** Generic catalogue id ("sofa", "bed", …), the IKEA item number, or the Poly Pizza model id. */
  readonly type: string;
  readonly name: string;
  /** Centre of the footprint. */
  readonly x: number;
  readonly y: number;
  /** Degrees, clockwise on the plan. */
  readonly rotation: number;
  readonly width: number;
  readonly depth: number;
  readonly height: number;
  readonly elevation: number;
  readonly color: string;
  readonly material: string;
  readonly locked: boolean;
  /**
   * Flipped left to right in the item's own frame (along its width), so a corner sofa or a
   * kitchen run can face the other way. Optional: plans saved before it existed read as unmirrored.
   */
  readonly mirrored?: boolean;
  /** IKEA and Poly Pizza: where the GLB comes from (IKEA relative to the API origin). */
  readonly modelPath?: string;
  /**
   * IKEA and Poly Pizza: the procedural shape drawn in place of a missing model, guessed from the
   * product type. Absent means a plain box (and for plans saved before it existed). Modelled IKEA
   * beds and mattresses carry it too, so a mattress can lie on the bed.
   */
  readonly shape?: Shape;
  readonly imageUrl?: string;
  /** Poly Pizza only: the creator credit its licence asks for. */
  readonly credit?: ItemCredit;
}

export type FloorMaterial = "oak" | "walnut" | "concrete" | "terrazzo" | "tile" | "carpet";

/** Name and floor of a room. Rooms are derived from walls; this anchors meta to a point inside. */
export interface RoomMeta {
  readonly id: string;
  readonly x: number;
  readonly y: number;
  readonly name: string;
  readonly floor: FloorMaterial;
  /**
   * How much of the room counts towards the living area (Wohnfläche), 1 when missing. Balconies,
   * loggias and terraces usually count a quarter, at most half (§ 4 WoFlV).
   */
  readonly countedShare?: number;
}

/** The shares a room can count towards the living area with, full first. */
export const COUNTED_SHARES = [1, 0.5, 0.25, 0] as const;

/** Placement of the traced floor plan image. The image itself stays on the device. */
export interface Underlay {
  readonly name: string;
  readonly pixelWidth: number;
  readonly pixelHeight: number;
  /** Plan position of the image's top-left corner. */
  readonly x: number;
  readonly y: number;
  readonly metresPerPixel: number;
  readonly rotation: number;
  readonly opacity: number;
  readonly visible: boolean;
  readonly locked: boolean;
}

export interface Plan {
  readonly version: 1;
  readonly corners: readonly Corner[];
  readonly walls: readonly Wall[];
  readonly openings: readonly Opening[];
  readonly items: readonly Item[];
  readonly rooms: readonly RoomMeta[];
  readonly defaultFloor: FloorMaterial;
  readonly underlay: Underlay | null;
}

export const EMPTY_PLAN: Plan = {
  version: 1,
  corners: [],
  walls: [],
  openings: [],
  items: [],
  rooms: [],
  defaultFloor: "oak",
  underlay: null,
};

export interface Point {
  readonly x: number;
  readonly y: number;
}
