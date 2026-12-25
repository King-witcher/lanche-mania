import { dishesForStars, HIGH_RATING_STARS, STAR_VISIT } from "@/modules/catalog";
import { DAY, HOUR, MINUTE } from "@/shared/kernel";
import { describe, expect, it } from "vitest";
import { menuReputation } from "./reputation";
import { simulateDining, type DiningSimulationInput } from "./simulate";
import { visitDueAtMs } from "./star-visit";

const GOAL = STAR_VISIT.streakMinutes;
/** Plenty of these many different dishes. */
const menu = (dishes: number) =>
  Array.from({ length: dishes }, (_, i) => ({ counterId: `c${i}`, recipeKey: `dish-${i}`, servings: 10_000 }));

const hall: DiningSimulationInput = {
  fromMs: 0,
  toMs: HOUR,
  reputation: 100,
  streakMinutes: 0,
  arrivalCarry: 0,
  customersServedTotal: 1_000,
  seats: 14,
  waiters: 2,
  decorPoints: 0,
  comfortLevel: 0,
  counters: menu(5),
};
const minutesAfter = (change: Partial<DiningSimulationInput>) => simulateDining({ ...hall, ...change }).streakMinutes;
const ENOUGH = dishesForStars(HIGH_RATING_STARS);
/** The lowest rating that counts, with the dishes that keep it there. */
const AT_THE_LIMIT = { reputation: menuReputation(ENOUGH), counters: menu(ENOUGH) };

describe("star visit", () => {
  it("conta os minutos atendendo com nota alta, e para na meta", () => {
    expect(minutesAfter({ toMs: 4 * HOUR })).toBe(4 * 60);
    expect(minutesAfter({ ...AT_THE_LIMIT, toMs: 4 * HOUR })).toBe(4 * 60);
    expect(minutesAfter({ toMs: (GOAL + 60) * MINUTE })).toBe(GOAL);
  });

  it("recomeça quando a nota deixa de ser alta", () => {
    expect(minutesAfter({ ...AT_THE_LIMIT, streakMinutes: GOAL - 1, counters: menu(1), toMs: MINUTE })).toBe(0);
  });

  it("com o balcão vazio, o tempo não conta nem zera a contagem", () => {
    expect(minutesAfter({ streakMinutes: 100, counters: [], toMs: DAY })).toBe(100);
    expect(minutesAfter({ streakMinutes: 100, toMs: HOUR })).toBe(160);
  });

  it("não se perde depois de garantida, mesmo que a nota caia", () => {
    expect(minutesAfter({ streakMinutes: GOAL, counters: menu(1), toMs: 2 * DAY })).toBe(GOAL);
  });

  it("vem na hora na primeira vez, e depois respeita o intervalo entre uma e outra", () => {
    expect(visitDueAtMs({ streakMinutes: GOAL - 1, lastAtMs: null })).toBeNull();
    expect(visitDueAtMs({ streakMinutes: GOAL, lastAtMs: null })).toBe(0);
    expect(visitDueAtMs({ streakMinutes: GOAL, lastAtMs: 5 * DAY })).toBe(5 * DAY + STAR_VISIT.everyMs);
  });
});
