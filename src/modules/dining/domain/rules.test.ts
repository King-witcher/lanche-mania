import { describe, expect, it } from "vitest";
import { COMFORT_LEVELS } from "@/modules/catalog";
import { comfortFactor, customersPerHour, decorBonus, decorFactor, hallBreakdown, seatsForWaiters } from "./rules";

describe("customersPerHour", () => {
  it("multiplies reputation and decor", () => {
    expect(customersPerHour({ seats: 4, reputation: 0, decorScore: 0, waiters: 6, comfortLevel: 0, movement: 1, crowd: 1 })).toBeCloseTo(8);
    expect(customersPerHour({ seats: 4, reputation: 100, decorScore: 80, waiters: 6, comfortLevel: 0, movement: 1, crowd: 1 })).toBeCloseTo(
      24 * decorFactor(80),
    );
  });

  it("ignores the chairs no waiter looks after", () => {
    const hall = { reputation: 75, decorScore: 0, waiters: 2, comfortLevel: 0, movement: 1, crowd: 1 };
    expect(customersPerHour({ ...hall, seats: 14 })).toBeCloseTo(70);
    expect(customersPerHour({ ...hall, seats: 30 })).toBeCloseTo(70);
    expect(customersPerHour({ ...hall, seats: 30, waiters: 0 })).toBe(0);
  });

  it("still rewards reputation and decor in a hall with chairs to spare", () => {
    const crowded = { seats: 30, reputation: 50, decorScore: 0, waiters: 2, comfortLevel: 0, movement: 1, crowd: 1 };
    expect(customersPerHour({ ...crowded, reputation: 100 })).toBeGreaterThan(customersPerHour(crowded));
    expect(customersPerHour({ ...crowded, decorScore: 20 })).toBeGreaterThan(customersPerHour(crowded));
  });
});

describe("seatsForWaiters", () => {
  it("is the same for every waiter", () => {
    expect(seatsForWaiters(3)).toBe(21);
    expect(seatsForWaiters(0)).toBe(0);
  });
});

describe("decorBonus", () => {
  it("is worth half more at 80 points and a steady gain each time the points double", () => {
    expect(decorBonus(0)).toBe(0);
    expect(decorBonus(80)).toBeCloseTo(0.5, 2);
    for (const points of [400, 800, 3_200]) expect(decorBonus(points * 2) - decorBonus(points)).toBeCloseTo(0.21, 1);
  });

  it("always grows, each time by less", () => {
    const gains = [0, 50, 100, 150, 200].map((points) => decorBonus(points + 10) - decorBonus(points));
    expect(gains.every((gain) => gain > 0)).toBe(true);
    expect(gains).toEqual(gains.toSorted((a, b) => b - a));
  });
});

describe("decorFactor", () => {
  it("splits the bonus evenly: customers times what each one pays make the whole of it", () => {
    expect(decorFactor(0)).toBe(1);
    for (const points of [30, 80, 500]) expect(decorFactor(points) ** 2).toBeCloseTo(1 + decorBonus(points));
  });
});

describe("comfort", () => {
  const hall = { seats: 14, reputation: 75, decorScore: 80, waiters: 2, movement: 1, crowd: 1 };

  it("splits each level's bonus evenly between customers and what each one pays", () => {
    expect(comfortFactor(0)).toBe(1);
    for (const { level, bonus } of COMFORT_LEVELS) {
      const plain = hallBreakdown({ ...hall, comfortLevel: 0 });
      const comfortable = hallBreakdown({ ...hall, comfortLevel: level });
      const income = (b: typeof plain) => b.flow * b.roomFactor;
      expect(income(comfortable) / income(plain)).toBeCloseTo(1 + bonus);
      expect(comfortable.flow / plain.flow).toBeCloseTo(comfortable.roomFactor / plain.roomFactor);
    }
  });
});

describe("hallBreakdown", () => {
  it("explains the flow factor by factor", () => {
    const hall = { seats: 26, reputation: 50, decorScore: 2, waiters: 3, comfortLevel: 0, movement: 1, crowd: 1 };
    const b = hallBreakdown(hall);
    expect(b).toMatchObject({ seats: 26, waiterSeats: 21, attendedSeats: 21, baseFlow: 105 });
    expect(b.reputationFactor).toBeCloseTo(0.8);
    expect(b.decorFactor).toBeCloseTo(Math.sqrt(1 + 0.31 * Math.log(1.1)));
    expect(b.flow).toBeCloseTo(105 * 0.8 * b.decorFactor);
  });
});
