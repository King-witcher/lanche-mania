import { describe, expect, it } from "vitest";
import { afterMissed, afterServed, reputationFactor, reputationStars, type ReputationState } from "./reputation";

const gain = (reputation: number) => afterServed({ reputation, floor: null }).reputation - reputation;
const loss = (reputation: number) => reputation - afterMissed({ reputation, floor: null }).reputation;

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
    expect(afterServed({ reputation: 100, floor: null }).reputation).toBe(100);
    expect(afterMissed({ reputation: 0, floor: null }).reputation).toBe(0);
  });

  it("loses at most 1 star per stretch without food", () => {
    const miss = (state: ReputationState, times: number) => Array.from({ length: times }).reduce(afterMissed, state);

    const firstStretch = miss({ reputation: 100, floor: null }, 5_000);
    expect(reputationStars(firstStretch.reputation)).toBe(4);
    expect(miss(firstStretch, 5_000)).toEqual(firstStretch);

    const secondStretch = miss(afterServed(firstStretch), 5_000);
    expect(reputationStars(secondStretch.reputation)).toBeCloseTo(3, 1);
  });
});
