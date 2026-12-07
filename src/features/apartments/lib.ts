import type { IconName } from "@/components/Icon";
import type { LocalApartment } from "@/local/db";

export type StorageFilter = "all" | "local" | "synced";

export const APARTMENT_ICONS = [
  "house",
  "building",
  "key",
  "heart",
  "briefcase",
  "cabin",
  "leaf",
  "plant",
  "sparkle",
  "compass",
] as const satisfies readonly IconName[];
export type ApartmentIcon = (typeof APARTMENT_ICONS)[number];

export function apartmentIcon(name: string): IconName {
  return (APARTMENT_ICONS as readonly string[]).includes(name) ? (name as IconName) : "house";
}

export function filterApartments(
  list: readonly LocalApartment[],
  filter: StorageFilter,
  query: string,
): LocalApartment[] {
  const q = query.trim().toLowerCase();
  return list
    .filter((a) => !a.deleted)
    .filter((a) => filter === "all" || (filter === "synced") === a.syncEnabled)
    .filter((a) => q === "" || a.name.toLowerCase().includes(q))
    .sort((m, n) => n.updatedAt - m.updatedAt);
}

export const ROOM_HEIGHT_MIN = 1.8;
export const ROOM_HEIGHT_MAX = 6;
export const ROOM_HEIGHT_STEP = 0.05;

export type StartFrom = "blank" | "image" | "area";
