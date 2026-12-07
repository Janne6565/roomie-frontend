import type { InviteDto, MemberDto } from "@/api/generated/model";

export type JoinRole = "EDITOR" | "VIEWER";

const DAY_MS = 86_400_000;

export function inviteUrl(token: string, origin = globalThis.location?.origin ?? ""): string {
  return `${origin}/invite/${token}`;
}

/** What the link row shows: the URL without its scheme, as the design writes it. */
export function displayUrl(url: string): string {
  return url.replace(/^https?:\/\//, "");
}

/** Whole days left, rounded up (a fresh week-long link says 7); null when it never expires. */
export function daysLeft(expiresAt: string | null | undefined, now = Date.now()): number | null {
  if (!expiresAt) return null;
  return Math.max(0, Math.ceil((Date.parse(expiresAt) - now) / DAY_MS));
}

export function createdToday(invite: InviteDto, now = Date.now()): boolean {
  return new Date(invite.createdAt).toDateString() === new Date(now).toDateString();
}

/** Owner first, then the caller, then everyone else in the order they joined. */
export function orderMembers(members: readonly MemberDto[], userId: string | null): MemberDto[] {
  const rank = (m: MemberDto) => (m.role === "OWNER" ? 0 : m.userId === userId ? 1 : 2);
  return [...members].sort((a, b) => rank(a) - rank(b));
}
