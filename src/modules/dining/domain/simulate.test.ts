import { DAY, HOUR, MINUTE } from "@/shared/kernel";
import { describe, expect, it } from "vitest";
import { tipFactor } from "./popularity";
import { MAX_REPUTATION, menuReputation } from "./reputation";
import { GRAND_OPENING } from "./rules";
import { simulateDining, type CounterSupply, type DiningSimulationInput, type DiningSimulationResult } from "./simulate";

const DISHES = ["cafe_coado", "pao_de_queijo", "misto_quente", "coxinha", "brigadeiro"];
/** One counter for each of these amounts of servings, all with different dishes. */
const menu = (...servings: number[]): CounterSupply[] =>
  servings.map((count, i) => ({ counterId: `c${i}`, recipeKey: DISHES[i], servings: count }));

// 3 stars and past the grand opening: 64 customers an hour, one or two a minute.
const base: DiningSimulationInput = {
  fromMs: 0,
  toMs: HOUR,
  reputation: 50,
  streakMinutes: 0,
  arrivalCarry: 0,
  customersServedTotal: 1_000,
  seats: 14,
  waiters: 2,
  decorPoints: 0,
  comfortLevel: 0,
  counters: [],
};

function sums(entries: readonly (readonly [string | number, number])[]): Map<string | number, number> {
  const totals = new Map<string | number, number>();
  for (const [key, count] of entries) totals.set(key, (totals.get(key) ?? 0) + count);
  return totals;
}

/** The same window in many calls, as when the player has the game open: each one starts from what the last one left. */
function inManyCalls(input: DiningSimulationInput, everyMs: number): DiningSimulationResult[] {
  const parts: DiningSimulationResult[] = [];
  let next = input;
  for (let toMs = input.fromMs + everyMs; toMs < input.toMs + everyMs; toMs += everyMs) {
    const part = simulateDining({ ...next, toMs: Math.min(toMs, input.toMs) });
    parts.push(part);
    const { reputation, streakMinutes, arrivalCarry, simulatedUntilMs: fromMs } = part;
    const customersServedTotal = next.customersServedTotal + part.customersServed;
    const eaten = sums(part.consumption.map(({ counterId, count }) => [counterId, count]));
    const counters = next.counters.map((c) => ({ ...c, servings: c.servings - (eaten.get(c.counterId) ?? 0) }));
    next = { ...next, fromMs, reputation, streakMinutes, arrivalCarry, customersServedTotal, counters };
  }
  return parts;
}

/** What some calls in a row add up to, and how they leave the hall. */
function outcome(parts: readonly DiningSimulationResult[]) {
  const { reputation, streakMinutes, arrivalCarry, simulatedUntilMs } = parts[parts.length - 1];
  return {
    eaten: sums(parts.flatMap((part) => part.consumption).map((c) => [`${c.counterId} × ${c.tipFactor}`, c.count])),
    byChoice: sums(parts.flatMap((part) => part.servedByChoice).map(({ dishes, served }) => [dishes, served])),
    customers: sums(parts.flatMap((part) => [["all", part.customersServed] as const, ["high rating", part.servedWithHighRating] as const])),
    hall: { reputation, streakMinutes, arrivalCarry, simulatedUntilMs },
  };
}

describe("simulateDining", () => {
  it("dá o mesmo em uma chamada ou em várias, com a comida acabando no meio", () => {
    // From the first customer ever to a high rating, and then hours without food; the window starts in the middle of a minute.
    const input = {
      ...base,
      fromMs: 12_345,
      toMs: 12 * HOUR,
      reputation: 80,
      customersServedTotal: 0,
      decorPoints: 310,
      counters: menu(120, 120, 120, 120, 120),
    };
    const whole = simulateDining(input);
    expect(whole.customersServed, "sells everything").toBe(600);
    expect(whole.streakMinutes, "gets to a high rating").toBeGreaterThan(0);

    for (const everyMs of [40_000, 7 * MINUTE, 95 * MINUTE]) expect(outcome(inManyCalls(input, everyMs))).toEqual(outcome([whole]));
  });

  it("não traz ninguém e não muda nada sem comida, sem lugares ou sem garçom", () => {
    const quiet = { ...base, toMs: 2 * DAY, reputation: 90, streakMinutes: 100, arrivalCarry: 0.4, counters: menu(500) };
    for (const change of [{ counters: [] }, { counters: menu(0, 0) }, { seats: 0 }, { waiters: 0 }]) {
      expect(simulateDining({ ...quiet, ...change }), Object.keys(change)[0]).toEqual({
        consumption: [],
        customersServed: 0,
        servedWithHighRating: 0,
        servedByChoice: [],
        reputation: 90,
        streakMinutes: 100,
        arrivalCarry: 0.4,
        simulatedUntilMs: 2 * DAY,
      });
    }
  });

  it("deixa o primeiro cliente de todos esperando a comida na porta, e só ele", () => {
    // Two seats: without the wait, nobody would come in the first minute.
    const servedInAMinute = (customersServedTotal: number) => {
      const hall = { ...base, seats: 2, customersServedTotal };
      const { arrivalCarry } = simulateDining({ ...hall, toMs: 10 * MINUTE });
      expect(arrivalCarry, "the database only takes a carry below 1").toBeLessThan(1);
      return simulateDining({ ...hall, arrivalCarry, toMs: MINUTE, counters: menu(10) }).customersServed;
    };
    expect(servedInAMinute(0)).toBe(1);
    expect(servedInAMinute(1)).toBe(0);
  });

  it("enche a casa na inauguração, que vai passando até o movimento normal", () => {
    const servedInAnHour = (customersServedTotal: number) =>
      simulateDining({ ...base, customersServedTotal, counters: menu(1_000) }).customersServed;
    const served = [0, ...GRAND_OPENING.map(({ untilServed }) => untilServed)].map(servedInAnHour);
    for (const [i, count] of served.slice(1).entries()) expect(count).toBeLessThan(served[i]);
    expect(served.at(-1)).toBe(servedInAnHour(base.customersServedTotal));
  });

  it("conta no máximo 7 dias", () => {
    const now = 30 * DAY;
    const hall = { ...base, toMs: now, counters: menu(100_000, 100_000) };
    expect(simulateDining({ ...hall, fromMs: 0 })).toEqual(simulateDining({ ...hall, fromMs: now - 7 * DAY }));
  });

  it("sobe a gorjeta junto com a nota durante uma ausência longa", () => {
    const { consumption } = simulateDining({ ...base, toMs: DAY, counters: menu(1_000, 1_000, 1_000, 1_000, 1_000) });
    const tips = consumption.map((c) => c.tipFactor);
    expect(tips).toEqual(tips.toSorted((a, b) => a - b));
    expect(tips[0]).toBe(tipFactor(base));
    expect(tips.at(-1)).toBe(tipFactor({ ...base, reputation: menuReputation(5) }));
  });

  it("separa quem comeu por quantos pratos diferentes havia para escolher", () => {
    const { servedByChoice, customersServed } = simulateDining({ ...base, toMs: 10 * HOUR, counters: menu(20, 80, 200) });
    expect(servedByChoice.map(({ dishes }) => dishes)).toEqual([3, 2, 1]);
    expect(sums(servedByChoice.map(({ served }) => ["all", served])).get("all")).toBe(customersServed);

    const [coffee] = menu(500);
    expect(simulateDining({ ...base, counters: [coffee, { ...coffee, counterId: "c1" }] }).servedByChoice).toMatchObject([{ dishes: 1 }]);
  });

  it("separa quem comeu com a nota alta, sem contar quem vinha quando a comida acabou", () => {
    const climbing = simulateDining({ ...base, reputation: menuReputation(2), toMs: 10 * HOUR, counters: menu(500, 500, 500, 500, 500) });
    expect(climbing.servedWithHighRating).toBeGreaterThan(0);
    expect(climbing.servedWithHighRating).toBeLessThan(climbing.customersServed);

    // Four customers in the minute that sells the only serving.
    const last = simulateDining({ ...base, reputation: MAX_REPUTATION, seats: 56, waiters: 8, toMs: MINUTE, counters: menu(1) });
    expect(last).toMatchObject({ customersServed: 1, servedWithHighRating: 1, servedByChoice: [{ dishes: 1, served: 1 }] });
  });
});
