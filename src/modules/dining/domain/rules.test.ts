import { describe, expect, it } from "vitest";
import { customersPerHour, hallBreakdown } from "./rules";

describe("customersPerHour", () => {
  it("applies the worst reputation and the capped decor bonus", () => {
    expect(customersPerHour({ seats: 4, reputation: 0, decorScore: 0, waiters: 6 })).toBeCloseTo(8);
    expect(customersPerHour({ seats: 4, reputation: 100, decorScore: 80, waiters: 6 })).toBeCloseTo(36);
  });

  it("is limited by waiters", () => {
    expect(customersPerHour({ seats: 30, reputation: 100, decorScore: 0, waiters: 2 })).toBe(80);
  });
});

describe("hallBreakdown", () => {
  it("explains a demand-limited hall factor by factor", () => {
    const hall = { seats: 4, reputation: 50, decorScore: 2, waiters: 1 };
    const b = hallBreakdown(hall);
    expect(b.baseDemand).toBe(20);
    expect(b.reputationFactor).toBeCloseTo(0.8);
    expect(b.decorBonus).toBeCloseTo(0.02);
    expect(b.waiterCapacity).toBe(40);
    expect(b.limitedBy).toBe("demand");
    expect(b.flow).toBeCloseTo(customersPerHour(hall));
  });

  it("names the waiters as the limit when they cap the demand", () => {
    const b = hallBreakdown({ seats: 30, reputation: 100, decorScore: 0, waiters: 2 });
    expect(b.limitedBy).toBe("waiters");
    expect(b.flow).toBe(80);
  });
});
