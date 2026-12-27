import { expect, it } from "vitest";
import type { PlayContext } from "../pipeline/context";
import { currentWorldFacts } from "./record-progress";

it("os fatos do mundo contam os móveis da sala e do baú, e cada prato no balcão uma vez", async () => {
  const room = {
    items: [{ furnitureKey: "mesa_retro" }, { furnitureKey: "fogao_retro_2" }],
    stored: [{ furnitureKey: "jukebox", quantity: 3 }],
  };
  const counters = [
    { recipeKey: "coxinha", servings: 5 },
    { recipeKey: "coxinha", servings: 9 },
    { recipeKey: "pudim", servings: 1 },
    { recipeKey: null, servings: 0 },
  ];
  const ctx = {
    cafe: { getRoomView: async () => room },
    kitchen: { getKitchenView: async () => ({ counters }) },
    dining: { getDiningView: async () => ({ reputation: 97.5 }) },
    progression: { getLevel: async () => 9 },
  } as unknown as PlayContext;

  const { furnitureKeys, dishesOnCounters, stars } = await currentWorldFacts(ctx);
  expect(furnitureKeys).toEqual(["mesa_retro", "fogao_retro", "jukebox"]);
  expect(dishesOnCounters).toBe(2);
  // 4,9 ainda não são 5 estrelas.
  expect(stars).toBe(4);
});
