import type { LocalApartment } from "./db";

/** The account's role; an apartment with no sharing data is the user's own. */
export function roleOf(apartment: LocalApartment): "owner" | "editor" | "viewer" {
  return apartment.role ?? "owner";
}

export function canEdit(apartment: LocalApartment): boolean {
  return roleOf(apartment) !== "viewer" && !apartment.lostAccess;
}

export function sharedWithMe(apartment: LocalApartment): boolean {
  return roleOf(apartment) !== "owner";
}

/** Owned and at least one other person has access. */
export function sharedByMe(apartment: LocalApartment): boolean {
  return roleOf(apartment) === "owner" && (apartment.people?.length ?? 0) > 1;
}

/** Everyone with access other than the given account. */
export function others(apartment: LocalApartment, userId: string | null): LocalApartment["people"] {
  return (apartment.people ?? []).filter((p) => p.id !== userId);
}

export function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  const first = parts[0]?.[0] ?? "";
  const last = parts.length > 1 ? (parts[parts.length - 1]?.[0] ?? "") : (parts[0]?.[1] ?? "");
  return (first + last).toUpperCase();
}

/** The first name, for copy like "Anna changed this plan". */
export function firstName(name: string): string {
  return name.trim().split(/\s+/)[0] ?? name;
}

/** A stable avatar tint per person, one of the design's four. */
export function avatarTint(id: string): 1 | 2 | 3 | 4 {
  let hash = 0;
  for (const char of id) hash = (hash * 31 + char.charCodeAt(0)) | 0;
  return ((Math.abs(hash) % 4) + 1) as 1 | 2 | 3 | 4;
}
