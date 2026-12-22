import type { Expansion, LevelReward, Mission } from "../types";

export const MAX_LEVEL = 30;

/** Total XP needed to *reach* `level` (level 1 = 0 XP). */
export function xpToReachLevel(level: number): number {
  if (level <= 1) return 0;
  return 8 * (level * level - 1);
}

/**
 * XP comes from selling, not cooking: each customer who eats grants this much
 * (GDD §7). Cooking ahead without customers to eat it earns nothing.
 */
export const XP_PER_CUSTOMER_SERVED = 1;

export function levelRewardFor(level: number): LevelReward {
  return { coins: 50 * level, premium: 1 };
}

export const EXPANSIONS: readonly Expansion[] = [
  { tier: 0, size: 10, unlockLevel: 1, price: { currency: "coins", amount: 0 } },
  { tier: 1, size: 12, unlockLevel: 3, price: { currency: "coins", amount: 1_000 } },
  { tier: 2, size: 14, unlockLevel: 6, price: { currency: "coins", amount: 3_000 } },
  { tier: 3, size: 16, unlockLevel: 10, price: { currency: "coins", amount: 8_000 } },
  { tier: 4, size: 18, unlockLevel: 15, price: { currency: "coins", amount: 20_000 } },
  { tier: 5, size: 20, unlockLevel: 20, price: { currency: "coins", amount: 45_000 } },
];

/** The size the café may reach: its lot in the city is reserved from the start. */
export const MAX_CAFE_SIZE = Math.max(...EXPANSIONS.map((e) => e.size));

/** Waiters: start with 1; one more slot every 3 levels, up to 6. */
export function maxWaitersForLevel(level: number): number {
  return Math.min(6, 1 + Math.floor(level / 3));
}

/** Price of hiring the next waiter, given how many are already hired. */
export function waiterHirePrice(currentWaiters: number): number {
  return 200 * currentWaiters;
}

/** Sequential tutorial-like chain. A mission becomes active once `requires` is claimed. */
export const MISSIONS: readonly Mission[] = [
  {
    key: "primeiro_cafe",
    title: "O primeiro café",
    description: "Prepare um café coado no fogão e leve ao balcão.",
    goal: { type: "cook_recipe", recipeKey: "cafe_coado", count: 1 },
    reward: { coins: 30, premium: 0, xp: 5 },
  },
  {
    key: "primeiros_clientes",
    title: "Casa cheia",
    description: "Sirva 10 clientes.",
    goal: { type: "serve_customers", count: 10 },
    reward: { coins: 50, premium: 0, xp: 5 },
    requires: "primeiro_cafe",
  },
  {
    key: "mais_lugares",
    title: "Mais lugares",
    description: "Compre 2 cadeiras e vire cada uma para uma mesa.",
    goal: { type: "buy_furniture", kind: "chair", count: 2 },
    reward: { coins: 60, premium: 0, xp: 5 },
    requires: "primeiros_clientes",
  },
  {
    key: "fornada",
    title: "Fornada",
    description: "Prepare 3 pães de queijo.",
    goal: { type: "cook_recipe", recipeKey: "pao_de_queijo", count: 3 },
    reward: { coins: 80, premium: 1, xp: 10 },
    requires: "mais_lugares",
  },
  {
    key: "ambiente_agradavel",
    title: "Ambiente agradável",
    description: "Coloque 3 itens de decoração.",
    goal: { type: "place_decor", count: 3 },
    reward: { coins: 100, premium: 0, xp: 10 },
    requires: "fornada",
  },
  {
    key: "reforco_na_equipe",
    title: "Reforço na equipe",
    description: "Contrate mais um garçom.",
    goal: { type: "hire_waiter", count: 1 },
    reward: { coins: 150, premium: 1, xp: 15 },
    requires: "ambiente_agradavel",
  },
  {
    key: "nivel_tres",
    title: "Subindo de vida",
    description: "Chegue ao nível 3.",
    goal: { type: "reach_level", level: 3 },
    reward: { coins: 200, premium: 1, xp: 0 },
    requires: "reforco_na_equipe",
  },
  {
    key: "primeira_reforma",
    title: "Primeira reforma",
    description: "Amplie a lanchonete.",
    goal: { type: "expand_cafe", tier: 1 },
    reward: { coins: 300, premium: 2, xp: 20 },
    requires: "nivel_tres",
  },
  {
    key: "cem_clientes",
    title: "Freguesia fiel",
    description: "Sirva 100 clientes.",
    goal: { type: "serve_customers", count: 100 },
    reward: { coins: 400, premium: 2, xp: 30 },
    requires: "primeira_reforma",
  },
];
