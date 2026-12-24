import { describe, expect, it } from "vitest";
import { afterMissed, afterNeighborRating, afterServed, isAtFloor, reputationFactor, reputationStars, type ReputationState } from "./reputation";

const gain = (reputation: number) => afterServed({ reputation, floor: null }).reputation - reputation;
const loss = (reputation: number) => reputation - afterMissed({ reputation, floor: null }).reputation;

describe("reputation", () => {
  it("goes from 1 to 5 stars, and a new café starts in the middle", () => {
    expect([0, 50, 75, 100].map(reputationStars)).toEqual([1, 3, 4, 5]);
  });

  it("cuts the stars to tenths instead of rounding, and the demand follows", () => {
    expect([52.4, 52.5, 99.99].map(reputationStars)).toEqual([3, 3.1, 4.9]);
    expect(reputationFactor(99.99)).toBe(reputationFactor(97.5));
    expect(reputationFactor(100)).toBeGreaterThan(reputationFactor(99.99));
  });

  it("gets to the full 5 stars, about 250 customers after 4.9", () => {
    let state: ReputationState = { reputation: 97.5, floor: null };
    let served = 0;
    while (reputationStars(state.reputation) < 5 && served < 1_000) {
      state = afterServed(state);
      served += 1;
    }
    expect(Math.abs(served - 250)).toBeLessThanOrEqual(1);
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

  it("loses at most 2 stars per stretch without food", () => {
    const miss = (state: ReputationState, times: number) => Array.from({ length: times }).reduce(afterMissed, state);

    const firstStretch = miss({ reputation: 100, floor: null }, 5_000);
    expect(reputationStars(firstStretch.reputation)).toBe(3);
    expect(miss(firstStretch, 5_000)).toEqual(firstStretch);

    const secondStretch = miss(afterServed(firstStretch), 5_000);
    expect(reputationStars(secondStretch.reputation)).toBe(1);
  });

  it("reaches the limit when the player sees 2 stars less, or 1 star", () => {
    const starsAtFloor = (reputation: number) => {
      let state = afterMissed({ reputation, floor: null });
      for (let missed = 1; !isAtFloor(state) && missed < 5_000; missed++) state = afterMissed(state);
      return reputationStars(state.reputation);
    };

    expect([100, 87.5, 50, 10].map(starsAtFloor)).toEqual([3, 2.5, 1, 1]);
    expect(isAtFloor({ reputation: 0, floor: null })).toBe(false);
  });
});

describe("afterNeighborRating", () => {
  it("lifts the rating like that many satisfied customers, never past 5 stars", () => {
    let served: ReputationState = { reputation: 50, floor: null };
    for (let i = 0; i < 50; i++) served = afterServed(served);
    expect(afterNeighborRating({ reputation: 50, floor: null }, 50)).toEqual(served);
    expect(afterNeighborRating({ reputation: 100, floor: null }, 50).reputation).toBe(100);
  });

  it("does not end a stretch without food: its limit stays", () => {
    expect(afterNeighborRating({ reputation: 40, floor: 30 }, 50).floor).toBe(30);
  });
});
