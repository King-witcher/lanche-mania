import { dishesForStars, NEIGHBOR_RATING_MINUTES, STAR_STEPS } from "@/modules/catalog";
import { DAY, HOUR, MINUTE } from "@/shared/kernel";
import { describe, expect, it } from "vitest";
import {
  afterNeighborRating,
  afterServingMinute,
  MAX_REPUTATION,
  MAX_STARS,
  menuReputation,
  menuStars,
  MIN_REPUTATION,
  reputationStars,
} from "./reputation";
import { simulateDining } from "./simulate";

function after(ms: number, reputation: number, dishes: number): number {
  let rating = reputation;
  for (let minute = 0; minute < ms / MINUTE; minute++) rating = afterServingMinute(rating, dishes);
  return rating;
}

/** The rating once it had time to go from one end of the scale to the other. */
const settled = (reputation: number, dishes: number): number => after(4 * DAY, reputation, dishes);

describe("reputation", () => {
  it("vai de 1 a 5 estrelas, cortada em décimos e nunca arredondada para cima", () => {
    expect([0, 50, 75, 100].map(reputationStars)).toEqual([1, 3, 4, 5]);
    expect([52.4, 52.5, 99.99].map(reputationStars)).toEqual([3, 3.1, 4.9]);
  });

  it("mede a variedade: cada degrau pede mais pratos e vale mais que o anterior, e todo prato novo conta até as 5 estrelas", () => {
    expect(STAR_STEPS.map(({ dishes }) => menuStars(dishes))).toEqual(STAR_STEPS.map(({ stars }) => stars));
    const steps = (of: (nth: number) => number) => STAR_STEPS.slice(1).map((_, i) => of(i + 1) - of(i));
    for (const effort of [steps((i) => STAR_STEPS[i].dishes), steps((i) => STAR_STEPS[i].bonus)]) expect(effort).toEqual(effort.toSorted((a, b) => a - b));

    const most = dishesForStars(MAX_STARS);
    const ratings = Array.from({ length: most }, (_, i) => menuStars(i + 1));
    expect(new Set(ratings).size).toBe(most);
    expect([ratings.at(-1), menuStars(most + 4)]).toEqual([MAX_STARS, MAX_STARS]);
  });

  it("chega exatamente ao que o cardápio merece, subindo ou descendo, e para ali", () => {
    for (const start of [MIN_REPUTATION, 60, MAX_REPUTATION]) {
      for (const dishes of [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12]) {
        const rating = settled(start, dishes);
        expect(reputationStars(rating), `${dishes} pratos, começando em ${start}`).toBe(menuStars(dishes));
        expect(afterServingMinute(rating, dishes)).toBe(rating);
      }
    }
  });

  it("cai mais devagar do que sobe: a noite com um prato só não desfaz o dia", () => {
    const [worst, best] = [1, 5].map(menuReputation);
    const risen = after(6 * HOUR, worst, 5) - worst;
    const fallen = best - after(6 * HOUR, best, 1);
    expect(fallen).toBeGreaterThan(0);
    expect(fallen).toBeLessThan(risen);
  });

  it("leva o mesmo tempo para mudar num salão pequeno e num grande", () => {
    const counters = [1, 2, 3, 4, 5].map((nth) => ({ counterId: `c${nth}`, recipeKey: `dish-${nth}`, servings: 10_000 }));
    const usual = {
      fromMs: 0,
      reputation: 50,
      streakMinutes: 0,
      arrivalCarry: 0,
      customersServedTotal: 1_000,
      decorPoints: 0,
      comfortLevel: 0,
      counters,
    };
    const starsAfter = (hours: number, seats: number, waiters: number) =>
      reputationStars(simulateDining({ ...usual, toMs: hours * HOUR, seats, waiters }).reputation);
    for (const hours of [4, 8, 16]) expect(starsAfter(hours, 4, 1)).toBe(starsAfter(hours, 56, 8));
  });
});

describe("afterNeighborRating", () => {
  it("só faz a nota subir, e nunca passa de 5 estrelas", () => {
    for (const reputation of [0, 50, 90, 99.99]) {
      const rated = afterNeighborRating(reputation, NEIGHBOR_RATING_MINUTES);
      expect(rated).toBeGreaterThan(reputation);
      expect(rated).toBeLessThanOrEqual(MAX_REPUTATION);
    }
    expect(afterNeighborRating(MAX_REPUTATION, NEIGHBOR_RATING_MINUTES)).toBe(MAX_REPUTATION);
  });
});
