import { expect, it } from "vitest";
import { findRecipe, xpToReachLevel } from "@/modules/catalog";
import type { ChallengeRecord } from "@/modules/progression";
import { contextInMemory, NOW, PLAYER } from "./context-in-memory";
import { peekWorld, syncWorld } from "./sync-world";

const COFFEE_XP = findRecipe("cafe_coado")!.xpPerServing;

/** Has to add up to every coin sold, tips and seasoning included. */
const EARN_COINS: ChallengeRecord = {
  id: "moedas",
  key: "moedas",
  track: "daily",
  size: "easy",
  goal: { type: "earn_coins", count: 1_000_000 },
  reward: { coins: 0, premium: 0 },
  progress: 0,
  seen: [],
  endsAt: new Date(NOW.getTime() + 3_600_000),
  completedAt: null,
  claimedAt: null,
};

const save = async () => {};

/** Ten coffees: three seasoned and two plain with a tip, then five without it. */
const hall = {
  dining: {
    getDiningView: async () => ({ reputation: 0 }),
    previewSimulation: async () => ({
      result: {
        consumption: [
          { counterId: "a", count: 5, tipFactor: 1.5 },
          { counterId: "a", count: 5, tipFactor: 1 },
        ],
        customersServed: 10,
        servedWithHighRating: 0,
        servedByChoice: [{ dishes: 1, served: 10 }],
      },
      save,
    }),
  },
  kitchen: {
    getKitchenView: async () => ({ counters: [] }),
    getPantry: async () => ({}),
    previewConsumption: async () => ({
      sold: [
        [
          { recipeKey: "cafe_coado", servings: 3, pricePerServing: 60 },
          { recipeKey: "cafe_coado", servings: 2, pricePerServing: 40 },
        ],
        [{ recipeKey: "cafe_coado", servings: 5, pricePerServing: 40 }],
      ],
      save,
    }),
  },
};

it("as vendas da sync somam o que entrou no saldo e no XP, com tempero, gorjeta e boost", async () => {
  // O boost cobre as cinco porções com gorjeta, que valem mais XP, e uma das outras.
  const { ctx, player } = contextInMemory({ boostServings: 6, challenges: [EARN_COINS] }, hall);
  const { sales, coinsEarned, xpEarned, customersServed } = await syncWorld(ctx);

  const total = (worth: (sale: (typeof sales)[number]) => number) => sales.reduce((sum, sale) => sum + sale.servings * worth(sale), 0);
  expect(total(() => 1)).toBe(customersServed);
  expect(total((sale) => sale.pricePerServing)).toBe(coinsEarned);
  expect(total((sale) => sale.xpPerServing)).toBe(xpEarned);

  expect(coinsEarned).toBe(3 * 90 + 2 * 60 + 5 * 40);
  expect(xpEarned).toBe(5 * 2 * Math.round(COFFEE_XP * 1.5) + 2 * COFFEE_XP + 4 * COFFEE_XP);
  expect(player.boost.servingsLeft).toBe(0);
  expect(player.xp.xp).toBe(xpEarned);
  expect(player.ledger[0]).toMatchObject({ reason: "customers", amount: coinsEarned });
  expect(player.challenges[0].progress).toBe(coinsEarned);
  expect(player.tallies).toEqual([{ eventType: "customers_served", subject: "", total: 10 }]);
});

it("quem só olha vê o que a sync gravaria, e não grava nada", async () => {
  const counter = (id: string, recipeKey: string, seasonedServings: number) => ({
    id,
    recipeKey,
    servings: 30,
    pricePerServing: 40,
    filledAt: NOW,
    seasoningKey: seasonedServings > 0 ? "canela" : null,
    seasonedServings,
  });
  // Duas horas fora, faltando 1 XP para o nível 2, com boost para só parte das vendas.
  const cafeOfAna = () =>
    contextInMemory({
      xp: { xp: xpToReachLevel(2) - 1, level: 1 },
      boostServings: 12,
      counters: [counter("a", "cafe_coado", 9), counter("b", "coxinha", 0)],
      dining: { reputation: 60, lastSimulatedAt: new Date(NOW.getTime() - 7_200_000), customersServedTotal: 900 },
      waiters: 1,
      seats: 7,
    });

  const looked = cafeOfAna();
  const seen = await peekWorld(looked.ctx);
  expect(looked.player).toEqual(cafeOfAna().player);
  expect(looked.ctx.notices).toEqual([]);

  const { ctx, player } = cafeOfAna();
  const lastSync = await syncWorld(ctx);
  expect(seen).toMatchObject({
    lastSync,
    kitchen: await ctx.kitchen.getKitchenView(PLAYER),
    dining: await ctx.dining.getDiningView(PLAYER),
    progress: await ctx.progression.getLevelProgress(PLAYER),
  });
  expect(lastSync.customersServed).toBeGreaterThan(0);
  expect(player.xp.level).toBeGreaterThan(1);
});
