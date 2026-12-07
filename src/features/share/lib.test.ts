import { describe, expect, it } from "vitest";
import type { MemberDto } from "@/api/generated/model";
import { daysLeft, displayUrl, inviteUrl, orderMembers } from "./lib";

const NOW = Date.parse("2026-12-07T10:00:00Z");

describe("share lib", () => {
  it("builds and trims the invite url", () => {
    const url = inviteUrl("k7Q2m9fa", "https://roomie.example");
    expect(url).toBe("https://roomie.example/invite/k7Q2m9fa");
    expect(displayUrl(url)).toBe("roomie.example/invite/k7Q2m9fa");
  });

  it("counts the days a link has left", () => {
    expect(daysLeft(null, NOW)).toBeNull();
    expect(daysLeft("2026-12-14T10:00:00Z", NOW)).toBe(7);
    expect(daysLeft("2026-12-07T12:00:00Z", NOW)).toBe(1);
    expect(daysLeft("2026-12-01T10:00:00Z", NOW)).toBe(0);
  });

  it("puts the owner first and the caller second", () => {
    const m = (userId: string, role: MemberDto["role"]): MemberDto => ({
      userId,
      role,
      name: userId,
      email: `${userId}@example.test`,
      since: "2026-12-01T00:00:00Z",
    });
    const ordered = orderMembers([m("jonas", "VIEWER"), m("me", "EDITOR"), m("anna", "OWNER")], "me");
    expect(ordered.map((x) => x.userId)).toEqual(["anna", "me", "jonas"]);
  });
});
