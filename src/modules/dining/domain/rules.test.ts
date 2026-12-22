import { describe, expect, it } from "vitest";
import { customersPerHour, hallBreakdown } from "./rules";

describe("customersPerHour", () => {
  it("applies the worst reputation and the capped decor bonus", () => {
    expect(customersPerHour({ seats: 4, reputation: 0, decorScore: 0, waiters: 6, movement: 1 })).toBeCloseTo(8);
    expect(customersPerHour({ seats: 4, reputation: 100, decorScore: 80, waiters: 6, movement: 1 })).toBeCloseTo(36);
  });

  it("ignores the chairs no waiter looks after", () => {
    const hall = { reputation: 75, decorScore: 0, waiters: 2, movement: 1 };
    expect(customersPerHour({ ...hall, seats: 14 })).toBeCloseTo(70);
    expect(customersPerHour({ ...hall, seats: 30 })).toBeCloseTo(70);
    expect(customersPerHour({ ...hall, seats: 30, waiters: 0 })).toBe(0);
  });

  it("still rewards reputation and decor in a hall with chairs to spare", () => {
    const crowded = { seats: 30, reputation: 50, decorScore: 0, waiters: 2, movement: 1 };
    expect(customersPerHour({ ...crowded, reputation: 100 })).toBeGreaterThan(customersPerHour(crowded));
    expect(customersPerHour({ ...crowded, decorScore: 20 })).toBeGreaterThan(customersPerHour(crowded));
  });
});

describe("hallBreakdown", () => {
  it("explains the flow factor by factor", () => {
    const hall = { seats: 26, reputation: 50, decorScore: 2, waiters: 3, movement: 1 };
    const b = hallBreakdown(hall);
    expect(b).toMatchObject({ seats: 26, waiterSeats: 21, attendedSeats: 21, baseFlow: 105 });
    expect(b.reputationFactor).toBeCloseTo(0.8);
    expect(b.decorBonus).toBeCloseTo(0.02);
    expect(b.flow).toBeCloseTo(105 * 0.8 * 1.02);
  });
});
