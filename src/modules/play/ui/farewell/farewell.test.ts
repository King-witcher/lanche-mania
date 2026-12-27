import { describe, expect, it } from "vitest";
import type { StoveView } from "@/modules/kitchen/client";
import { HOUR, MINUTE } from "@/shared/kernel";
import { NOW, snapshotWith } from "../guide/snapshot-fixture";
import { farewellAt } from "./farewell";

const dish = (msLeft: number, startedAgo = MINUTE): Partial<StoveView> => ({
  recipeKey: "lasanha",
  cookingStartedAt: NOW - startedAgo,
  readyAt: NOW + msLeft,
  spoilsAt: NOW + msLeft + 24 * HOUR,
});

describe("farewellAt", () => {
  it("says goodbye when every stove will be cooking for a while", () => {
    const farewell = farewellAt(snapshotWith({ stoves: [dish(8 * HOUR), dish(2 * HOUR, 5 * MINUTE)] }), NOW);
    expect(farewell).toMatchObject({
      filledAt: NOW - MINUTE,
      times: { next: { kind: "at", at: NOW + 2 * HOUR }, firstSpoilsAt: NOW + 26 * HOUR },
      foodLasts: false,
    });
  });

  it("does not while there is something to do at a stove, now or in a few minutes", () => {
    for (const other of [{}, dish(-MINUTE), dish(-25 * HOUR), dish(5 * MINUTE)]) {
      expect(farewellAt(snapshotWith({ stoves: [dish(8 * HOUR), other] }), NOW)).toBeNull();
    }
  });

  it("stays the same as the time goes by", () => {
    const snapshot = snapshotWith({ stoves: [dish(8 * HOUR)], counters: [{ recipeKey: "lasanha", servings: 100 }] });
    expect(farewellAt(snapshot, NOW + 5 * MINUTE)).toEqual(farewellAt(snapshot, NOW));
  });
});
