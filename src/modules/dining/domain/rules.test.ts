import { describe, expect, it } from "vitest";
import { customersPerHour } from "./rules";

describe("customersPerHour", () => {
  it("applies reputation floor and capped decor bonus", () => {
    expect(customersPerHour({ seats: 4, reputation: 0, decorScore: 0, waiters: 6 })).toBeCloseTo(7.2);
    expect(customersPerHour({ seats: 4, reputation: 100, decorScore: 80, waiters: 6 })).toBeCloseTo(36);
  });

  it("is limited by waiters", () => {
    expect(customersPerHour({ seats: 30, reputation: 100, decorScore: 0, waiters: 2 })).toBe(80);
  });
});
