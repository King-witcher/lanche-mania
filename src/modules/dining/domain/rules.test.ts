import { describe, expect, it } from "vitest";
import { customersPerHour, hallBreakdown, SEATS_PER_WAITER, type HallCapacity } from "./rules";

const HALL: HallCapacity = { seats: 14, waiters: 2, reputation: 50, decorPoints: 0, comfortLevel: 0, crowd: 1 };

describe("customersPerHour", () => {
  it("só conta os lugares que têm garçom", () => {
    const flow = (seats: number, waiters: number) => customersPerHour({ ...HALL, seats, waiters });
    const attended = 2 * SEATS_PER_WAITER;
    expect(flow(attended - 1, 2)).toBeLessThan(flow(attended, 2));
    expect(flow(attended + 10, 2)).toBe(flow(attended, 2));
    expect(flow(attended, 0)).toBe(0);
  });

  it("aumenta com a popularidade mesmo com cadeiras sobrando", () => {
    const crowded = { ...HALL, seats: 30 };
    for (const change of [{ reputation: 100 }, { decorPoints: 200 }, { comfortLevel: 1 }]) {
      expect(customersPerHour({ ...crowded, ...change })).toBeGreaterThan(customersPerHour(crowded));
    }
  });
});

describe("hallBreakdown", () => {
  it("divide a popularidade em duas partes: os clientes a mais vezes a gorjeta dão o total", () => {
    for (const change of [{}, { reputation: 100 }, { reputation: 80, decorPoints: 590, comfortLevel: 7 }]) {
      const { flow, baseFlow, tipFactor, popularity } = hallBreakdown({ ...HALL, ...change });
      expect((flow / baseFlow) * tipFactor).toBeCloseTo(popularity);
    }
  });
});
