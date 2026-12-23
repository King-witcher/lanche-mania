import { describe, expect, it } from "vitest";
import { customersPerHour, decorBonus, hallBreakdown } from "./rules";

describe("customersPerHour", () => {
  it("multiplies reputation and decor", () => {
    expect(customersPerHour({ seats: 4, reputation: 0, decorScore: 0, waiters: 6, movement: 1 })).toBeCloseTo(8);
    expect(customersPerHour({ seats: 4, reputation: 100, decorScore: 80, waiters: 6, movement: 1 })).toBeCloseTo(24 * 1.5);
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

describe("decorBonus", () => {
  it("brings half more customers at 80 points and never doubles them", () => {
    expect(decorBonus(0)).toBe(0);
    expect(decorBonus(80)).toBeCloseTo(0.5);
    expect(decorBonus(10_000)).toBeLessThan(1);
  });

  it("always grows, each time by less", () => {
    const gains = [0, 50, 100, 150, 200].map((points) => decorBonus(points + 10) - decorBonus(points));
    expect(gains.every((gain) => gain > 0)).toBe(true);
    expect(gains).toEqual(gains.toSorted((a, b) => b - a));
  });
});

describe("hallBreakdown", () => {
  it("explains the flow factor by factor", () => {
    const hall = { seats: 26, reputation: 50, decorScore: 2, waiters: 3, movement: 1 };
    const b = hallBreakdown(hall);
    expect(b).toMatchObject({ seats: 26, waiterSeats: 21, attendedSeats: 21, baseFlow: 105 });
    expect(b.reputationFactor).toBeCloseTo(0.8);
    expect(b.decorBonus).toBeCloseTo(2 / 82);
    expect(b.flow).toBeCloseTo(105 * 0.8 * (1 + 2 / 82));
  });
});
