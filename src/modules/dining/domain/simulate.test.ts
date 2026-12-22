import { describe, expect, it } from "vitest";
import { DAY, HOUR, MINUTE } from "@/shared/kernel";
import { reputationStars } from "./reputation";
import { simulateDining, type DiningSimulationInput } from "./simulate";

// 2 seats, 1 waiter, 3 stars: demand = 2 × 5 × 0.8 = 8/h.
const base: DiningSimulationInput = {
  fromMs: 0,
  toMs: HOUR,
  reputation: 50,
  arrivalCarry: 0,
  seats: 2,
  decorScore: 0,
  waiters: 1,
  counters: [],
};

describe("simulateDining", () => {
  it("counts missed customers and lowers reputation when there is no food", () => {
    const result = simulateDining(base);

    expect(result.customersServed).toBe(0);
    expect(result.customersMissed).toBeGreaterThan(0);
    expect(result.reputation).toBeCloseTo(50 * 0.996 ** result.customersMissed);
    expect(result.reputationChange).toBeCloseTo(result.reputation - 50);
    expect(result.coinsEarned).toBe(0);
  });

  it("serves from the fullest counter, ties going to the oldest dish", () => {
    const result = simulateDining({
      ...base,
      toMs: 24 * MINUTE,
      counters: [
        { counterId: "new", servings: 3, pricePerServing: 10, filledAtMs: 200 },
        { counterId: "old", servings: 3, pricePerServing: 20, filledAtMs: 100 },
      ],
    });

    // 24 min at 8/h = 3.2 → 3 customers: old (3→2), new (3→2), old (2→1).
    expect(result.customersServed).toBe(3);
    expect(result.consumption).toEqual([
      { counterId: "new", count: 1 },
      { counterId: "old", count: 2 },
    ]);
    expect(result.coinsEarned).toBe(50);
    expect(result.reputation).toBeCloseTo(50.6);
  });

  it("keeps fractional arrivals and partial steps for the next call", () => {
    const result = simulateDining({ ...base, toMs: 10 * MINUTE + 30_000 });

    expect(result.simulatedUntilMs).toBe(10 * MINUTE);
    // 10 steps × 8/60 = 1.33 → 1 customer, 0.33 carried.
    expect(result.customersMissed).toBe(1);
    expect(result.arrivalCarry).toBeCloseTo(0.33);
  });

  it("is the same in one call or in many", () => {
    const whole = simulateDining({ ...base, toMs: 3 * HOUR });
    let carried = { fromMs: 0, reputation: base.reputation, arrivalCarry: 0 };
    let missed = 0;
    for (let toMs = 7 * MINUTE + 1_234; toMs <= 3 * HOUR; toMs += 7 * MINUTE) {
      const part = simulateDining({ ...base, ...carried, toMs });
      carried = { fromMs: part.simulatedUntilMs, reputation: part.reputation, arrivalCarry: part.arrivalCarry };
      missed += part.customersMissed;
    }
    const rest = simulateDining({ ...base, ...carried, toMs: 3 * HOUR });

    expect(missed + rest.customersMissed).toBe(whole.customersMissed);
    expect(rest.reputation).toBeCloseTo(whole.reputation);
  });

  it("simulates at most 7 days", () => {
    const now = 30 * DAY;
    const capped = simulateDining({ ...base, reputation: 100, fromMs: 0, toMs: now });
    const week = simulateDining({ ...base, reputation: 100, fromMs: now - 7 * DAY, toMs: now });

    expect(capped).toEqual(week);
    expect(capped.simulatedUntilMs).toBe(now);
    expect(reputationStars(capped.reputation).toFixed(1)).toBe("1.1");
  });

  it("does nothing without waiters", () => {
    const result = simulateDining({ ...base, waiters: 0, arrivalCarry: 0.4 });

    expect(result.customersMissed).toBe(0);
    expect(result.arrivalCarry).toBe(0.4);
    expect(result.simulatedUntilMs).toBe(HOUR);
  });

  it("limits the flow by waiter capacity", () => {
    // 20 seats at 100% → demand 120/h, but 1 waiter attends 40/h.
    const result = simulateDining({
      ...base,
      seats: 20,
      reputation: 100,
      counters: [{ counterId: "c", servings: 1_000, pricePerServing: 1, filledAtMs: 0 }],
    });

    expect(result.customersServed).toBe(40);
  });
});
