import { describe, expect, it } from "vitest";
import { arrivesAt, tileAt, TILES_PER_SECOND, isWorthRenewing } from "./stroll";

const STEP_MS = 1000 / TILES_PER_SECOND;
const stroll = { path: [{ x: -1, y: 8 }, { x: 0, y: 8 }, { x: 1, y: 8 }, { x: 1, y: 7 }], startedAt: 5_000 };

describe("stroll", () => {
  it("takes one step per tile and stops at the end", () => {
    expect(tileAt(stroll, 5_000)).toEqual({ x: -1, y: 8 });
    expect(tileAt(stroll, 5_000 + 2 * STEP_MS)).toEqual({ x: 1, y: 8 });
    expect(tileAt(stroll, 5_000 + 60_000)).toEqual({ x: 1, y: 7 });
    expect(arrivesAt(stroll)).toBeCloseTo(5_000 + 3 * STEP_MS);
  });

  it("stays at the start when the clock is behind", () => {
    expect(tileAt(stroll, 4_000)).toEqual({ x: -1, y: 8 });
  });

  it("standing still, has already arrived", () => {
    expect(arrivesAt({ path: [{ x: 1, y: 1 }], startedAt: 5_000 })).toBe(5_000);
  });
});

describe("isWorthRenewing", () => {
  const awake = { seenAt: 0, isAway: false };
  const away = { seenAt: 0, isAway: true };

  it("writes only now and then while nothing changes", () => {
    expect([isWorthRenewing(awake, false, 1_000), isWorthRenewing(awake, false, 4_000)]).toEqual([false, true]);
  });

  it("falls asleep right away when they go to another tab", () => {
    expect(isWorthRenewing(awake, true, 100, true)).toBe(true);
  });

  it("wakes up right away, but falls asleep only when no other screen is awake", () => {
    expect(isWorthRenewing(away, false, 1_000)).toBe(true);
    expect([isWorthRenewing(awake, true, 5_000), isWorthRenewing(awake, true, 6_000)]).toEqual([false, true]);
  });
});
