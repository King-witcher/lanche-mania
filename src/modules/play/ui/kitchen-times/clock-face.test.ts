import { describe, expect, it } from "vitest";
import type { CounterView, StoveView } from "@/modules/kitchen/client";
import { DAY, HOUR, MINUTE } from "@/shared/kernel";
import { NOW, snapshotWith } from "../guide/snapshot-fixture";
import { clockFace, shortWait } from "./clock-face";
import { foodOnCounters, kitchenTimesAt } from "./kitchen-times";

const FOOD: Partial<CounterView>[] = [{ recipeKey: "lasanha", servings: 50 }];

/** `msLeft` until it is ready. */
const dish = (msLeft: number, recipeKey = "lasanha"): Partial<StoveView> => ({
  recipeKey,
  cookingStartedAt: NOW - 2 * DAY,
  readyAt: NOW + msLeft,
});

function face(stoves: Partial<StoveView>[], counters = FOOD) {
  const snapshot = snapshotWith({ stoves, counters });
  return clockFace(kitchenTimesAt(snapshot.kitchen, foodOnCounters(snapshot), NOW), NOW);
}

describe("clockFace", () => {
  it("counts down to the next dish, calmly while there is food to sell", () => {
    expect(face([dish(2 * HOUR), dish(8 * HOUR), {}])).toEqual({ text: "2h", urgent: false });
    expect(face([dish(2 * HOUR)], [{}])).toEqual({ text: "2h", urgent: true });
  });

  it("does not hurry a player with a dish waiting, however long it has been there", () => {
    expect(face([dish(-HOUR)])).toEqual({ text: "Pronto!", urgent: false });
    expect(face([dish(-30 * DAY)])).toEqual({ text: "Pronto!", urgent: false });
  });

  it("says what is wrong when a stove is stuck", () => {
    expect(face([dish(-HOUR, "cafe_coado")])).toEqual({ text: "Sem balcão", urgent: true });
  });

  it("does not hurry a player with nothing on the stoves but food to sell", () => {
    expect(face([{}])).toEqual({ text: "Vazio", urgent: false });
  });
});

describe("shortWait", () => {
  it("rounds up to the minute, in the two biggest units", () => {
    expect([1, 12 * MINUTE, HOUR - 1, HOUR + 5 * MINUTE, 8 * HOUR, DAY + 3 * HOUR, 2 * DAY].map(shortWait)).toEqual([
      "1 min",
      "12 min",
      "1h",
      "1h05",
      "8h",
      "1d 3h",
      "2d",
    ]);
  });
});
