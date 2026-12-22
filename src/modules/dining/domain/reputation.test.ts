import { describe, expect, it } from "vitest";
import { reputationAfterReview, reputationFactor, reputationStars } from "./reputation";

const gain = (reputation: number) => reputationAfterReview(reputation, "served") - reputation;
const loss = (reputation: number) => reputation - reputationAfterReview(reputation, "missed");

describe("reputation", () => {
  it("goes from 1 to 5 stars, and a new café starts in the middle", () => {
    expect([0, 50, 75, 100].map(reputationStars)).toEqual([1, 3, 4, 5]);
  });

  it("is neutral at 4 stars and a bonus above", () => {
    expect(reputationFactor(75)).toBeCloseTo(1);
    expect(reputationFactor(100)).toBeCloseTo(1.2);
    expect(reputationFactor(0)).toBeCloseTo(0.4);
  });

  it("is easy to recover when low and easy to lose when high, even at 3 stars", () => {
    expect(gain(10)).toBeGreaterThan(gain(50));
    expect(loss(90)).toBeGreaterThan(loss(50));
    expect(gain(50)).toBeCloseTo(loss(50));
  });

  it("climbs from 1 star about as fast as from 3, despite the fewer customers", () => {
    const climbPerHour = (reputation: number) => gain(reputation) * reputationFactor(reputation);
    expect(climbPerHour(0)).toBeCloseTo(climbPerHour(50));
  });

  it("never leaves the scale", () => {
    expect(reputationAfterReview(100, "served")).toBe(100);
    expect(reputationAfterReview(0, "missed")).toBe(0);
  });
});
