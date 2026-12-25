import { describe, expect, it } from "vitest";
import type { PlacedItem } from "../domain";
import type { CafeDeps } from "./ports";
import { swapPieces } from "./swap-pieces";

/** A room in memory: piece `i` has that number as its id and stands on tile `i`. */
function roomWith(...keys: string[]) {
  const items: PlacedItem[] = keys.map((furnitureKey, i) => ({ id: String(i), furnitureKey, x: i, y: 0, rotation: 0 }));
  const deps = {
    cafes: { find: async () => ({}), touch: async () => {} },
    items: {
      listByPlayer: async () => items,
      findById: async (_: string, id: string) => items.find((item) => item.id === id) ?? null,
      changeFurniture: async (_: string, ids: readonly string[], furnitureKey: string) => {
        for (const item of items) if (ids.includes(item.id)) item.furnitureKey = furnitureKey;
      },
    },
  } as unknown as CafeDeps;
  const swap = (itemId: string, toKey: string, quantity: number) =>
    swapPieces(deps, {
      playerId: "ana",
      itemId,
      fromKey: keys[Number(itemId)],
      toKey,
      quantity,
      playerLevel: 99,
      now: new Date("2026-01-01T12:00:00Z"),
    });
  return { swap, keys: () => items.map(({ furnitureKey }) => furnitureKey) };
}

const CHAIRS = ["cadeira_madeira", "cadeira_retro", "cadeira_madeira", "cadeira_madeira_azul", "cadeira_madeira"];

describe("swapPieces", () => {
  it("troca só aquela peça, mesmo com outras iguais na sala", async () => {
    const { swap, keys } = roomWith(...CHAIRS);
    await swap("2", "cadeira_gala", 1);
    expect(keys()).toEqual(CHAIRS.map((key, i) => (i === 2 ? "cadeira_gala" : key)));
  });

  it("troca todas as iguais de uma vez, pelo preço de uma vezes quantas são", async () => {
    const [one, all] = [roomWith(...CHAIRS), roomWith(...CHAIRS)];
    const { price: each } = await one.swap("0", "cadeira_gala", 1);
    const { price } = await all.swap("0", "cadeira_gala", 3);
    expect(price).toEqual({ ...each, amount: 3 * each.amount });
    expect(all.keys()).toEqual(CHAIRS.map((key) => (key === "cadeira_madeira" ? "cadeira_gala" : key)));
  });

  it("recusa, sem mexer em nada, quando a sala já não tem quantas o jogador viu", async () => {
    const { swap, keys } = roomWith(...CHAIRS);
    for (const quantity of [2, 4]) await expect(swap("0", "cadeira_gala", quantity)).rejects.toThrow("cafe.not_swappable");
    expect(keys()).toEqual(CHAIRS);
  });
});
