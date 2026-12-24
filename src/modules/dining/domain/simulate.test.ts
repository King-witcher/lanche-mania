import { describe, expect, it } from "vitest";
import { DAY, HOUR, MINUTE } from "@/shared/kernel";
import { ALWAYS_OPEN, WARM_UP_MS } from "./opening";
import { reputationStars } from "./reputation";
import { simulateDining, type DiningSimulationInput } from "./simulate";

// 2 seats, 1 waiter, 3 stars: 2 × 5 × 0.8 = 8 customers/h.
const base: DiningSimulationInput = {
  fromMs: 0,
  toMs: HOUR,
  reputation: 50,
  reputationFloor: null,
  streakMinutes: 0,
  arrivalCarry: 0,
  customersServedTotal: 1_000,
  forgivesNoFood: false,
  seats: 2,
  decorScore: 0,
  waiters: 1,
  stations: [],
  opening: ALWAYS_OPEN,
  counters: [],
};

describe("simulateDining", () => {
  it("counts missed customers and lowers reputation when there is no food", () => {
    const result = simulateDining(base);

    expect(result.customersServed).toBe(0);
    expect(result.customersMissed).toBeGreaterThan(0);
    expect(result.reputation).toBeCloseTo(50 * 0.996 ** result.customersMissed);
    expect(result.starsChange).toBeCloseTo(reputationStars(result.reputation) - 3);
  });

  it("empties a small counter long before a full one", () => {
    const result = simulateDining({
      ...base,
      toMs: 10 * HOUR,
      counters: [
        { counterId: "few", servings: 10 },
        { counterId: "many", servings: 150 },
      ],
    });

    const [few, many] = result.consumption;
    expect(few).toMatchObject({ counterId: "few", count: 10 });
    expect(many.count).toBe(result.customersServed - 10);
    expect(result.customersMissed).toBe(0);
  });

  it("orders the same dishes in one call or in many", () => {
    const stocked = {
      ...base,
      counters: [
        { counterId: "a", servings: 15 },
        { counterId: "b", servings: 100 },
        { counterId: "c", servings: 100 },
      ],
    };
    const fromMs = 12_345;
    const whole = simulateDining({ ...stocked, fromMs, toMs: 8 * HOUR });

    let input = { ...stocked, fromMs };
    const eatenInAll = new Map<string, number>();
    for (let toMs = 7 * MINUTE; toMs < 8 * HOUR + 7 * MINUTE; toMs += 7 * MINUTE) {
      const part = simulateDining({ ...input, toMs: Math.min(toMs, 8 * HOUR) });
      const eaten = new Map(part.consumption.map((c) => [c.counterId, c.count]));
      const counters = input.counters
        .map((c) => ({ ...c, servings: c.servings - (eaten.get(c.counterId) ?? 0) }))
        .filter((c) => c.servings > 0);
      const { reputation, reputationFloor, arrivalCarry } = part;
      input = { ...input, fromMs: part.simulatedUntilMs, reputation, reputationFloor, arrivalCarry, counters };
      for (const [counterId, count] of eaten) eatenInAll.set(counterId, (eatenInAll.get(counterId) ?? 0) + count);
    }

    expect(eatenInAll).toEqual(new Map(whole.consumption.map((c) => [c.counterId, c.count])));
  });

  it("keeps fractional arrivals and partial steps for the next call", () => {
    const result = simulateDining({ ...base, toMs: 10 * MINUTE + 30_000 });

    expect(result.simulatedUntilMs).toBe(10 * MINUTE);
    // 10 steps × 8/60 = 1.33 → 1 customer, 0.33 carried.
    expect(result.customersMissed).toBe(1);
    expect(result.arrivalCarry).toBeCloseTo(0.33);
  });

  it("closes after losing 2 stars without food, the same in one call or in many", () => {
    const hall = { ...base, seats: 14, waiters: 2, reputation: 87.5 };
    const whole = simulateDining({ ...hall, toMs: 40 * HOUR });
    expect(whole.closedBecause).toBe("reputation_limit");
    expect(reputationStars(whole.reputation)).toBe(2.5);
    expect(whole.simulatedUntilMs).toBe(40 * HOUR);

    let input = hall;
    let missed = 0;
    let closedBecause = null;
    for (let toMs = 7 * MINUTE + 1_234; !closedBecause && toMs <= 40 * HOUR; toMs += 7 * MINUTE) {
      const part = simulateDining({ ...input, toMs });
      const { reputation, reputationFloor, arrivalCarry } = part;
      input = { ...input, fromMs: part.simulatedUntilMs, reputation, reputationFloor, arrivalCarry };
      missed += part.customersMissed;
      closedBecause = part.closedBecause;
    }

    expect(closedBecause).toBe("reputation_limit");
    expect(missed).toBe(whole.customersMissed);
    expect(input.reputation).toBeCloseTo(whole.reputation);
  });

  it("reopened without food, closes at the next customer instead of losing 2 more stars", () => {
    const { reputation, reputationFloor } = simulateDining({ ...base, reputation: 100, toMs: 40 * HOUR });
    const again = simulateDining({ ...base, reputation, reputationFloor, toMs: 40 * HOUR });

    expect(again).toMatchObject({ closedBecause: "reputation_limit", customersMissed: 1 });
  });

  it("simulates at most 7 days", () => {
    const now = 30 * DAY;
    const capped = simulateDining({ ...base, reputation: 100, fromMs: 0, toMs: now });
    const week = simulateDining({ ...base, reputation: 100, fromMs: now - 7 * DAY, toMs: now });

    expect(capped).toEqual(week);
    expect(capped.simulatedUntilMs).toBe(now);
    expect(reputationStars(capped.reputation)).toBe(3);
  });

  it("tells apart who ate at the top rating", () => {
    const counters = [{ counterId: "c", servings: 1_000 }];
    const climbing = simulateDining({ ...base, reputation: 99.95, toMs: 2 * HOUR, counters });

    expect(climbing.reputation).toBe(100);
    expect(climbing.servedAtFiveStars).toBeGreaterThan(0);
    expect(climbing.servedAtFiveStars).toBeLessThan(climbing.customersServed);
    expect(simulateDining({ ...base, counters }).servedAtFiveStars).toBe(0);
  });

  it("does nothing without waiters", () => {
    const result = simulateDining({ ...base, waiters: 0, arrivalCarry: 0.4 });

    expect(result.customersMissed).toBe(0);
    expect(result.arrivalCarry).toBe(0.4);
    expect(result.simulatedUntilMs).toBe(HOUR);
  });

  it("brings customers only to the seats a waiter looks after", () => {
    // 1 waiter looks after 7 of the 20 seats: 7 × 5 × 1.2 = 42/h.
    const result = simulateDining({
      ...base,
      seats: 20,
      reputation: 100,
      counters: [{ counterId: "c", servings: 1_000 }],
    });

    expect(result.customersServed).toBe(42);
  });

  it("brings more of them when the waiter has a station", () => {
    // 9 of the 20 seats: 9 × 5 × 1.2 = 54/h.
    const counters = [{ counterId: "c", servings: 1_000 }];
    expect(simulateDining({ ...base, seats: 20, stations: [2, 1], reputation: 100, counters }).customersServed).toBe(54);
  });

  it("brings nobody while closed: food, reputation and its limit stay as they were", () => {
    const counters = [{ counterId: "c", servings: 100 }];
    const opening = { isOpen: false, reopenedAtMs: null, closesWhenEmpty: false };
    const result = simulateDining({ ...base, toMs: 2 * DAY, reputationFloor: 40, arrivalCarry: 0.4, opening, counters });

    expect(result).toMatchObject({ consumption: [], customersServed: 0, customersMissed: 0, reputation: 50, reputationFloor: 40 });
    // The closed hours are over: opening again does not bring who would have come in them.
    expect(result.simulatedUntilMs).toBe(2 * DAY);
  });

  describe("set to close when the food runs out", () => {
    // 28 seats: more than one customer in some minutes, so the food also runs out in the middle of one.
    const hall = { ...base, seats: 28, waiters: 4, opening: { ...ALWAYS_OPEN, closesWhenEmpty: true } };
    const counters = [
      { counterId: "a", servings: 40 },
      { counterId: "b", servings: 33 },
    ];

    it("sells everything and closes before anyone finds the counters empty", () => {
      const result = simulateDining({ ...hall, toMs: 8 * HOUR, counters });

      expect(result).toMatchObject({ closedBecause: "scheduled", customersServed: 73, customersMissed: 0 });
      expect(result.reputation).toBeGreaterThan(base.reputation);
      // The closed hours are over, as when the player closes it.
      expect(result.simulatedUntilMs).toBe(8 * HOUR);
    });

    it("stays open while there is food", () => {
      expect(simulateDining({ ...hall, toMs: 10 * MINUTE, counters }).closedBecause).toBeNull();
    });

    it("closes at once when the food left without a customer", () => {
      expect(simulateDining({ ...hall, counters: [] })).toMatchObject({ closedBecause: "scheduled", customersMissed: 0, reputation: 50 });
    });
  });

  it("brings customers back little by little after reopening, in one call or in many", () => {
    const fromMs = 12_345;
    const hall = { ...base, seats: 14, waiters: 2, counters: [{ counterId: "c", servings: 1_000 }] };
    const reopened = { ...hall, fromMs, opening: { ...ALWAYS_OPEN, reopenedAtMs: fromMs } };
    const whole = simulateDining({ ...reopened, toMs: fromMs + WARM_UP_MS });

    let input = reopened;
    let served = 0;
    for (let toMs = fromMs + 15_000; toMs <= fromMs + WARM_UP_MS; toMs += 15_000) {
      const { reputation, reputationFloor, arrivalCarry, simulatedUntilMs, customersServed } = simulateDining({ ...input, toMs });
      input = { ...input, fromMs: simulatedUntilMs, reputation, reputationFloor, arrivalCarry };
      served += customersServed;
    }
    expect(served).toBe(whole.customersServed);

    // From 25% to 100%: about 62% of who comes to a hall that was already open.
    const usual = simulateDining({ ...hall, fromMs, toMs: fromMs + WARM_UP_MS });
    expect(whole.customersServed / usual.customersServed).toBeCloseTo(0.62, 1);
  });

  it("brings a crowd to the grand opening that fades little by little", () => {
    const counters = [{ counterId: "c", servings: 200 }];
    const served = (customersServedTotal: number) => simulateDining({ ...base, customersServedTotal, toMs: 50 * MINUTE, counters }).customersServed;
    // 24 customers/h, then 16, then the usual 8.
    expect(served(0)).toBe(20);
    expect(served(20)).toBe(13);
    expect(served(40)).toBe(6);
  });

  it("keeps the very first customer waiting for the food instead of leaving", () => {
    const beginner = { ...base, forgivesNoFood: true, customersServedTotal: 0 };
    const waiting = simulateDining({ ...beginner, toMs: 10 * MINUTE });
    expect(waiting.customersForgiven).toBe(0);
    expect(waiting.arrivalCarry).toBeCloseTo(1);
    expect(waiting.arrivalCarry, "the database only takes a carry below 1").toBeLessThan(1);
    const served = simulateDining({ ...beginner, arrivalCarry: waiting.arrivalCarry, toMs: MINUTE, counters: [{ counterId: "c", servings: 10 }] });
    expect(served.customersServed).toBe(1);
  });

  it("lets a beginner run out of food without a bad review", () => {
    const result = simulateDining({ ...base, forgivesNoFood: true, toMs: 10 * HOUR });
    expect(result).toMatchObject({ customersMissed: 0, reputation: 50, reputationFloor: null, closedBecause: null });
    expect(result.customersForgiven).toBe(80);
  });
});
