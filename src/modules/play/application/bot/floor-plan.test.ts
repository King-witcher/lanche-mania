import { describe, expect, it } from "vitest";
import { EXPANSIONS, maxWaitersForLevel, STARTING_STATE } from "@/modules/catalog";
import { canPlace, countSeats, type Layout, type PlacedItemView } from "@/modules/cafe/client";
import { SEATS_PER_WAITER } from "@/modules/dining/client";
import { nextMove } from "./arrange";
import { floorPlan, seatCapacity, type FloorPlan, type Spot } from "./floor-plan";

const PIECES = { table: "mesa_quadrada", chair: "cadeira_madeira", counter: "balcao_madeira", stove: "fogao_simples", decor: "vaso_planta" };

const put = (kind: keyof FloorPlan, spots: readonly Spot[]): PlacedItemView[] =>
  spots.map((spot, i) => ({ id: `${kind}-${i}`, furnitureKey: PIECES[kind], kind, ...spot }));

describe("floorPlan", () => {
  it.each(EXPANSIONS)("size $size: a room full of stoves still serves every chair", ({ size }) => {
    const seats = seatCapacity(size);
    const { table, chair, counter, stove } = floorPlan(size, seats);
    const items = [...put("table", table), ...put("chair", chair), ...put("counter", counter), ...put("stove", stove)];

    const room: Layout = { size, items };
    for (const item of items) expect(canPlace(room, item, item.id)).toEqual({ ok: true });
    expect(countSeats(room)).toBe(seats);
  });

  it("has seats for every waiter as soon as each size unlocks", () => {
    for (const { size, unlockLevel } of EXPANSIONS.filter(({ tier }) => tier < 5)) {
      const next = EXPANSIONS.find((e) => e.size > size)!;
      const waiters = maxWaitersForLevel(Math.max(unlockLevel, next.unlockLevel - 1));
      expect(seatCapacity(size)).toBeGreaterThanOrEqual(waiters * SEATS_PER_WAITER);
    }
  });
});

describe("nextMove", () => {
  /** Applies moves until there is none left, checking each one like the server does. */
  function tidy(size: number, start: PlacedItemView[], plan: FloorPlan): PlacedItemView[] {
    let items = start;
    for (let moves = 0; moves < 200; moves++) {
      const move = nextMove({ size, items }, plan);
      if (!move) return items;
      const { itemId, ...spot } = move;
      const item = items.find(({ id }) => id === itemId)!;
      expect(canPlace({ size, items }, { furnitureKey: item.furnitureKey, ...spot }, itemId)).toEqual({ ok: true });
      items = items.map((other) => (other.id === itemId ? { ...other, ...spot } : other));
    }
    throw new Error("never settles");
  }

  it("turns the room every player starts with into the plan", () => {
    const kinds = Object.fromEntries(Object.entries(PIECES).map(([kind, key]) => [key, kind as keyof FloorPlan]));
    const start = STARTING_STATE.furniture.map(({ key, ...spot }, i) => ({ id: `${i}`, furnitureKey: key, kind: kinds[key], ...spot }));

    expect(countSeats({ size: 10, items: tidy(10, start, floorPlan(10, 7)) })).toBe(4);
  });

  it("settles when pieces stand in each other's place", () => {
    const plan = floorPlan(10, 8);
    const [first, second] = plan.stove;
    const [table] = put("table", [first]);
    const [stove] = put("stove", [plan.table[0]]);

    const room = tidy(10, [table, stove, ...put("decor", [second])], plan);
    expect(room.find(({ kind }) => kind === "table")).toMatchObject(plan.table[0]);
    expect(room.find(({ kind }) => kind === "stove")).toMatchObject(first);
  });
});
