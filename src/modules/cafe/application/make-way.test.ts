import { describe, expect, it } from "vitest";
import type { PlacedItem } from "../domain";
import { makeWay } from "./make-way";
import type { CafeDeps } from "./ports";

/** A room in memory: piece `i` has that number as its id and stands on tile `i`. */
function roomWith(...keys: string[]) {
  let items: PlacedItem[] = keys.map((furnitureKey, i) => ({ id: String(i), furnitureKey, x: i, y: 0, rotation: 0 }));
  const chest: string[] = [];
  const deps = {
    cafes: { find: async () => ({ expansionTier: 0 }) },
    items: {
      listByPlayer: async () => items,
      findById: async (_: string, id: string) => items.find((item) => item.id === id) ?? null,
      delete: async (_: string, id: string) => {
        items = items.filter((item) => item.id !== id);
      },
    },
    stored: { addOne: async (_: string, key: string) => void chest.push(key) },
  } as unknown as CafeDeps;
  const drop = (furnitureKey: string, x: number, replacesId?: string) =>
    makeWay(deps, "ana", { furnitureKey, x, y: 0, rotation: 0 }, { replacesId, maxChairs: 2 });
  return { drop, chest, keys: () => items.map(({ furnitureKey }) => furnitureKey) };
}

const FULL = ["cadeira_madeira", "cadeira_retro", "balcao_madeira"];

describe("makeWay", () => {
  it("recusa mais uma cadeira na sala cheia, mas aceita no lugar de outra, que vai para o baú", async () => {
    const { drop, chest, keys } = roomWith(...FULL);
    await expect(drop("cadeira_gala", 5)).rejects.toThrow("cafe.too_many_chairs");
    await drop("cadeira_gala", 0, "0");
    expect(chest).toEqual(["cadeira_madeira"]);
    expect(keys()).toEqual(FULL.slice(1));
  });

  it("recusa o mesmo pedido repetido, sem guardar nada de novo", async () => {
    const { drop, chest, keys } = roomWith(...FULL);
    await drop("cadeira_gala", 0, "0");
    await expect(drop("cadeira_gala", 0, "0")).rejects.toThrow("cafe.item_not_found");
    expect(chest).toHaveLength(1);
    expect(keys()).toHaveLength(2);
  });

  it("só troca a peça que está naquela casa, do mesmo tipo e que não guarda comida", async () => {
    const { drop, chest, keys } = roomWith(...FULL);
    for (const [key, x, id] of [["cadeira_gala", 1, "0"], ["mesa_gala", 0, "0"], ["balcao_gala", 2, "2"]] as const) {
      await expect(drop(key, x, id)).rejects.toThrow("cafe.overlap");
    }
    expect(chest).toEqual([]);
    expect(keys()).toEqual(FULL);
  });
});
