import { describe, expect, it } from "vitest";
import { arrivesAt, tileAt, TILES_PER_SECOND } from "./stroll";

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
