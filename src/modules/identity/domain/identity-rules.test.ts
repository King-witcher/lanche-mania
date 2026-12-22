import { describe, expect, it } from "vitest";
import { DAY, addMs } from "@/shared/kernel";
import { normalizeUsername } from "./username";
import { isSessionExpired, sessionExpiresAt, shouldRenewSession } from "./session-lifetime";

describe("normalizeUsername", () => {
  it("lowercases and trims", () => {
    expect(normalizeUsername("  Joao_99 ")).toBe("joao_99");
  });

  it("rejects bad length and characters", () => {
    expect(() => normalizeUsername("ab")).toThrow("identity.username_length");
    expect(() => normalizeUsername("joão")).toThrow("identity.username_characters");
  });
});

describe("session lifetime", () => {
  const now = new Date("2026-01-01T00:00:00Z");

  it("lasts 30 days and renews only in the last 15", () => {
    const expiresAt = sessionExpiresAt(now);
    expect(isSessionExpired(expiresAt, addMs(now, 29 * DAY))).toBe(false);
    expect(isSessionExpired(expiresAt, addMs(now, 30 * DAY))).toBe(true);
    expect(shouldRenewSession(expiresAt, addMs(now, 10 * DAY))).toBe(false);
    expect(shouldRenewSession(expiresAt, addMs(now, 16 * DAY))).toBe(true);
  });
});
