import { describe, expect, it } from "vitest";
import { STAR_VISIT } from "@/modules/catalog";
import { DAY, HOUR, MINUTE } from "@/shared/kernel";
import { ALWAYS_OPEN } from "./opening";
import { simulateDining, type DiningSimulationInput } from "./simulate";
import { visitDueAtMs } from "./star-visit";

const GOAL = STAR_VISIT.streakMinutes;
// 14 seats at 5 stars: 84 customers an hour.
const hall: DiningSimulationInput = {
  fromMs: 0,
  toMs: 7 * HOUR,
  reputation: 100,
  reputationFloor: null,
  streakMinutes: 0,
  arrivalCarry: 0,
  customersServedTotal: 1_000,
  forgivesNoFood: false,
  seats: 14,
  decorScore: 0,
  waiters: 2,
  comfortLevel: 0,
  opening: ALWAYS_OPEN,
  counters: [{ counterId: "c", servings: 2_000 }],
};
const foodFor = (hours: number) => [{ counterId: "c", servings: 84 * hours }];
const minutesAfter = (input: Partial<DiningSimulationInput>) => simulateDining({ ...hall, ...input }).streakMinutes;

describe("the visit earned with 5 stars", () => {
  it("counts the minutes open with 5 stars, and stops at the goal", () => {
    expect(minutesAfter({ toMs: 4 * HOUR })).toBe(4 * 60);
    expect(minutesAfter({ toMs: 7 * HOUR })).toBe(GOAL);
    expect(minutesAfter({ toMs: 7 * HOUR, reputation: 90 })).toBe(0);
  });

  it("starts over when somebody finds no food or the café closes", () => {
    expect(minutesAfter({ counters: foodFor(5) })).toBe(0);
    const scheduled = { ...ALWAYS_OPEN, closesWhenEmpty: true };
    expect(minutesAfter({ counters: foodFor(5), opening: scheduled })).toBe(0);
  });

  it("is not lost once earned, whatever happens next", () => {
    expect(minutesAfter({ counters: foodFor(6.5), toMs: 12 * HOUR })).toBe(GOAL);
    expect(minutesAfter({ counters: [], streakMinutes: GOAL, toMs: 2 * DAY })).toBe(GOAL);
  });

  it("only waits while there are no seats, as in the middle of a remodel", () => {
    expect(minutesAfter({ seats: 0, streakMinutes: 100 })).toBe(100);
  });

  it("counts the same in one call or in many", () => {
    // 4.9 stars at first, and the food runs out long before the end.
    const start = { ...hall, reputation: 99.9, counters: foodFor(4) };
    const toMs = 5 * HOUR;
    const checkpoints: number[] = [];
    let input = start;
    for (let at = 7 * MINUTE; at <= toMs; at += 7 * MINUTE) {
      const part = simulateDining({ ...input, toMs: at });
      const eaten = part.consumption[0]?.count ?? 0;
      const counters = input.counters.map((c) => ({ ...c, servings: c.servings - eaten }));
      const { reputation, reputationFloor, arrivalCarry, streakMinutes } = part;
      input = { ...input, fromMs: part.simulatedUntilMs, reputation, reputationFloor, arrivalCarry, streakMinutes, counters };
      checkpoints.push(streakMinutes);
      expect(streakMinutes).toBe(simulateDining({ ...start, toMs: at }).streakMinutes);
    }
    expect(Math.max(...checkpoints)).toBeGreaterThan(60);
    expect(checkpoints.at(-1)).toBe(0);
  });

  it("comes at once the first time, then at most once every 3 days", () => {
    expect(visitDueAtMs({ streakMinutes: GOAL - 1, lastAtMs: null })).toBeNull();
    expect(visitDueAtMs({ streakMinutes: GOAL, lastAtMs: null })).toBe(0);
    expect(visitDueAtMs({ streakMinutes: GOAL, lastAtMs: 5 * DAY })).toBe(8 * DAY);
  });
});
