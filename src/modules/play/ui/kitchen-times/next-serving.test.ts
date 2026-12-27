import { describe, expect, it } from "vitest";
import type { StoveView } from "@/modules/kitchen/client";
import { MINUTE } from "@/shared/kernel";
import { NOW, snapshotWith, type Setup } from "../guide/snapshot-fixture";
import { nextServing } from "./next-serving";

const next = (setup: Setup) => nextServing(snapshotWith(setup).kitchen, NOW);

const dish = (recipeKey: string, msLeft: number): Partial<StoveView> => ({
  recipeKey,
  cookingStartedAt: NOW - 10 * MINUTE,
  readyAt: NOW + msLeft,
  spoilsAt: NOW + msLeft + 5 * MINUTE,
});

describe("nextServing", () => {
  it("waits for the first dish that gets ready", () => {
    expect(next({ stoves: [dish("pao_de_queijo", 8 * MINUTE), {}, dish("cafe_coado", 3 * MINUTE)] })).toEqual({ kind: "at", at: NOW + 3 * MINUTE });
  });

  it("is now when a ready dish fits on a counter", () => {
    expect(next({ stoves: [dish("cafe_coado", -MINUTE), dish("pao_de_queijo", MINUTE)] })).toEqual({ kind: "now" });
  });

  it("does not call the player for a dish that has no counter to go to", () => {
    const counters = [{ recipeKey: "pao_de_queijo", servings: 5 }];
    expect(next({ counters, stoves: [dish("cafe_coado", -MINUTE)] })).toEqual({ kind: "no_counter" });
    expect(next({ counters, stoves: [dish("cafe_coado", -MINUTE), dish("pao_de_queijo", MINUTE)] })).toEqual({ kind: "at", at: NOW + MINUTE });
  });

  it("has nothing to wait for with empty stoves or spoiled food", () => {
    expect(next({ stoves: [{}, dish("cafe_coado", -6 * MINUTE)] })).toEqual({ kind: "nothing_cooking" });
  });
});
