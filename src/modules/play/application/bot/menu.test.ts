import { describe, expect, it } from "vitest";
import { RECIPES } from "@/modules/catalog";
import { HOUR, MINUTE } from "@/shared/kernel";
import { bestMenu, chooseDish, servingsPerHour, type FoodOutlook } from "./menu";

const upTo = (level: number) => RECIPES.filter(({ unlockLevel }) => unlockLevel <= level);
const outlook = (change: Partial<FoodOutlook>): FoodOutlook => ({
  nowMs: 0,
  stoves: 2,
  flow: 60,
  roomFactor: 1,
  supply: [],
  otherStovesFreeAtMs: [0],
  ...change,
});

describe("bestMenu", () => {
  it("always has enough food for the customers when some dish is fast enough", () => {
    for (const flow of [20, 100, 400]) {
      const { dishes } = bestMenu(upTo(10), { stoves: 3, flow, roomFactor: 1 });
      expect(3 * Math.max(...dishes.map(servingsPerHour))).toBeGreaterThanOrEqual(flow);
    }
  });

  it("earns more per hour with more stoves, until the customers are the limit", () => {
    const worth = (stoves: number) => bestMenu(upTo(10), { stoves, flow: 100, roomFactor: 1 }).valuePerHour;
    expect(worth(6)).toBeGreaterThan(worth(3));
    expect(worth(200)).toBeCloseTo(worth(199));
  });
});

describe("chooseDish", () => {
  it("cooks something quick when the counters are empty", () => {
    expect(chooseDish(outlook({}), upTo(10))!.cookMs).toBeLessThanOrEqual(1 * MINUTE);
  });

  it("does not start a long dish on the last stove when the food would run out before it", () => {
    const busy = outlook({ supply: [{ atMs: 0, servings: 60 }], otherStovesFreeAtMs: [10 * HOUR] });
    expect(chooseDish(busy, upTo(10))!.cookMs).toBeLessThanOrEqual(1 * HOUR);
  });

  it("leaves the stove empty with food for many hours", () => {
    expect(chooseDish(outlook({ supply: [{ atMs: 0, servings: 5000 }] }), upTo(10))).toBeNull();
  });

  it("puts the dish of a mission first when there is time for it", () => {
    const mission = RECIPES.find(({ key }) => key === "misto_quente")!;
    expect(chooseDish(outlook({ supply: [{ atMs: 0, servings: 100 }] }), upTo(10), [mission])).toBe(mission);
  });
});
