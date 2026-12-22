import { describe, expect, it } from "vitest";
import { chooseCounter } from "./choose-counter";

const ARRIVALS = Array.from({ length: 6_000 }, (_, i) => ({ minute: 29_000_000 + Math.floor(i / 3), nth: i % 3 }));

describe("chooseCounter", () => {
  it("gives every counter with food the same chance, however full", () => {
    const counters = [{ servings: 200 }, { servings: 0 }, { servings: 1 }, { servings: 30 }];
    const chosen = ARRIVALS.map((arrival) => chooseCounter(counters, arrival));
    const shares = counters.map((counter) => chosen.filter((c) => c === counter).length / ARRIVALS.length);
    expect(shares[1]).toBe(0);
    for (const share of [shares[0], shares[2], shares[3]]) expect(Math.abs(share - 1 / 3)).toBeLessThan(0.03);
  });

  it("finds nothing when every counter is empty", () => {
    expect(chooseCounter([{ servings: 0 }], ARRIVALS[0])).toBeUndefined();
  });
});
