import type { Underlay } from "@/domain/types";
import { db } from "@/local/db";

export const MAX_IMAGE_BYTES = 20 * 1024 * 1024;
const ACCEPTED = ["image/png", "image/jpeg", "image/webp"];

export type ImportProblem =
  | { readonly kind: "unsupported"; readonly name: string }
  | { readonly kind: "tooLarge" };

export function checkImage(file: File): ImportProblem | null {
  if (!ACCEPTED.includes(file.type)) return { kind: "unsupported", name: file.name };
  if (file.size > MAX_IMAGE_BYTES) return { kind: "tooLarge" };
  return null;
}

/**
 * Stores the image on this device and places it so its long side spans about 12 m around
 * `centre`: a sensible guess for a flat until the user sets the real scale.
 */
export async function importUnderlay(
  apartmentId: string,
  file: File,
  centre: { x: number; y: number },
): Promise<Underlay> {
  const bitmap = await createImageBitmap(file);
  await db.underlays.put({ apartmentId, blob: file });
  const metresPerPixel = 12 / Math.max(bitmap.width, bitmap.height);
  return {
    name: file.name,
    pixelWidth: bitmap.width,
    pixelHeight: bitmap.height,
    x: centre.x - (bitmap.width * metresPerPixel) / 2,
    y: centre.y - (bitmap.height * metresPerPixel) / 2,
    metresPerPixel,
    rotation: 0,
    opacity: 0.6,
    visible: true,
    locked: false,
  };
}
