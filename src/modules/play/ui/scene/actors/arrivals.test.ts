import { describe, expect, it } from "vitest";
import type { HallGuest } from "../../state/hall-guests";
import { Arrivals } from "./arrivals";

const LONG_ENOUGH_MS = 10_000;
const anybody = (id: string): HallGuest => ({ id, recipeKey: null, pays: null, sinceMs: 0 });
const aurora: HallGuest = { ...anybody("visitor"), characterKey: "aurora" };
const hasSeat = () => true;
const isHere = (key: string) => key === "aurora";

describe("Arrivals, with a guest who has to be a certain person", () => {
  it("lets the others in first while that person is still here", () => {
    const arrivals = new Arrivals(() => {}, 0);
    arrivals.queueGuests([aurora, anybody("1")]);
    expect(arrivals.expected).toEqual(["aurora"]);

    expect(arrivals.next(LONG_ENOUGH_MS, hasSeat, isHere)?.guest?.id).toBe("1");
    expect(arrivals.next(LONG_ENOUGH_MS, hasSeat, isHere)).toBeNull();
    expect(arrivals.next(LONG_ENOUGH_MS, hasSeat, () => false)?.guest?.id).toBe("visitor");
  });

  it("never makes them somebody's friend, nor skips them when too many are waiting", () => {
    const settled: string[] = [];
    const arrivals = new Arrivals((id) => settled.push(id), 0);
    arrivals.queueGuests([aurora, ...Array.from({ length: 10 }, (_, i) => anybody(`${i}`))]);

    expect(settled).toEqual(["0", "1", "2"]);
    expect(arrivals.bringAlong()?.id).toBe("3");
    expect(arrivals.next(LONG_ENOUGH_MS, hasSeat, () => false)?.guest?.id).toBe("visitor");
  });
});
