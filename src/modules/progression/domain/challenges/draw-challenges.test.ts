import { describe, expect, it } from "vitest";
import { findChallenge, findFurniture, findRecipe, findSurface, FURNITURE, SURFACES, type SpecialChallenge } from "@/modules/catalog";
import { HOUR, MINUTE } from "@/shared/kernel";
import type { ChallengePlayer } from "./challenge-goals";
import { challengeText } from "./challenge-text";
import { drawDaily, drawTimed, specialFor, type RecentChallenge } from "./draw-challenges";
import { seededRandom } from "./random";

const player = (level: number, change: Partial<ChallengePlayer> = {}): ChallengePlayer => ({
  level,
  hasNeighbors: true,
  furnitureKeys: [],
  ownedKeys: [],
  ...change,
});

const LEVELS = [6, 9, 14, 20, 25, 30];
const DAYS = Array.from({ length: 60 }, (_, day) => day);

/** Two months of one player, each day knowing the one before. */
function months(level: number) {
  let recent: RecentChallenge[] = [];
  return DAYS.map((day) => {
    const drawn = drawDaily(player(level), recent, seededRandom(`p:${day}`));
    const before = recent;
    recent = drawn;
    return { drawn, before };
  });
}

describe("drawDaily", () => {
  it.each(LEVELS)("gives one of each size, of different themes and never yesterday's, at level %i", (level) => {
    for (const { drawn, before } of months(level)) {
      expect(drawn.map(({ size }) => size)).toEqual(["easy", "medium", "hard"]);
      const themes = drawn.map(({ key }) => (findChallenge(key) as { theme: string }).theme);
      expect(new Set(themes).size).toBe(3);
      for (const { key } of drawn) expect(before.map((b) => b.key)).not.toContain(key);
    }
  });

  it.each(LEVELS)("only asks for unlocked dishes and always says it in full, at level %i", (level) => {
    for (const { key, goal } of months(level).flatMap(({ drawn }) => drawn)) {
      if ("recipeKey" in goal) expect(findRecipe(goal.recipeKey)!.unlockLevel).toBeLessThanOrEqual(level);
      const { title, description } = challengeText(key, goal);
      expect(`${title} ${description}`).not.toMatch(/[{}]|undefined/);
      expect(goal.count).toBeGreaterThan(0);
    }
  });

  it.each(LEVELS)("easy fits one visit a day at level %i: its dishes are ready within half an hour", (level) => {
    for (const { size, goal } of months(level).flatMap(({ drawn }) => drawn)) {
      if (size === "easy" && "recipeKey" in goal) expect(findRecipe(goal.recipeKey)!.cookMs).toBeLessThanOrEqual(30 * MINUTE);
    }
  });

  it("varies from day to day", () => {
    const keys = new Set(months(9).flatMap(({ drawn }) => drawn.map(({ key }) => key)));
    expect(keys.size).toBeGreaterThanOrEqual(12);
  });

  it("sends nobody to a neighbor who does not exist", () => {
    const alone = DAYS.flatMap((day) => drawDaily(player(9, { hasNeighbors: false }), [], seededRandom(`${day}`)));
    expect(alone.filter(({ goal }) => goal.type === "visit_neighbors" || goal.type === "eat_at_neighbors")).toEqual([]);
  });

  it("asks for more at higher levels, and pays more", () => {
    const served = (level: number) =>
      DAYS.flatMap((day) => drawDaily(player(level), [], seededRandom(`${day}`))).find((c) => c.goal.type === "serve_customers" && c.size === "easy")!;
    expect(served(25).goal.count).toBeGreaterThan(served(9).goal.count);
    expect(served(25).reward.coins).toBeGreaterThan(served(9).reward.coins);
  });
});

describe("drawTimed", () => {
  const drawnFor = (change: Partial<ChallengePlayer>, level = 25) =>
    Array.from({ length: 400 }, (_, i) => drawTimed(player(level, change), [], seededRandom(`${i}`))!.challenge.goal);

  it("does not give Diamonds for minutes of stove", () => {
    for (const goal of LEVELS.flatMap((level) => drawnFor({}, level))) {
      if (goal.type === "cook_dish") expect(goal.count * findRecipe(goal.recipeKey)!.cookMs).toBeGreaterThanOrEqual(24 * HOUR);
    }
  });

  it("does not ask for a line the player keeps in the chest", () => {
    const retro = FURNITURE.filter((f) => f.line === "retro").map((f) => f.key);
    const lines = (change: Partial<ChallengePlayer>) => drawnFor(change).flatMap((g) => (g.type === "line_pieces" ? [g.line] : []));
    expect(lines({})).toContain("retro");
    expect(lines({ ownedKeys: retro })).not.toContain("retro");
  });

  const purchases = (level: number, ownedKeys: string[] = []) =>
    Array.from({ length: 400 }, (_, i) => drawTimed(player(level, { ownedKeys }), [], seededRandom(`${i}`))!.challenge).flatMap(
      ({ goal, reward }) => (goal.type === "buy_item" ? [{ itemKey: goal.itemKey, reward }] : []),
    );

  it("never pays enough to buy a luxury just to sell it back", () => {
    for (const { itemKey, reward } of LEVELS.flatMap((level) => purchases(level))) {
      const { price } = (findFurniture(itemKey) ?? findSurface(itemKey))!;
      expect(reward.coins).toBeLessThan(price.amount / 2);
    }
  });

  it("asks only for what the player does not have", () => {
    expect(purchases(25).length).toBeGreaterThan(0);
    expect(purchases(25, [...FURNITURE, ...SURFACES].map((item) => item.key))).toEqual([]);
  });
});

describe("specialFor", () => {
  const special: SpecialChallenge = {
    key: "torcida",
    title: "Torcida",
    description: "Venda {count} porções de {dish}.",
    ask: { type: "sell_dish", recipeKey: "pastel_de_queijo" },
    size: "timed",
    effort: 2,
    reward: { coinsPerLevel: 150, premium: 10 },
    startsAt: "2027-06-24T04:00-03:00",
    endsAt: "2027-07-26T04:00-03:00",
  };

  it("sizes the same challenge for each player, once they have the dish", () => {
    const random = seededRandom("x");
    expect(specialFor(special, player(5), random)).toBeNull();
    const [beginner, veteran] = [9, 25].map((level) => specialFor(special, player(level), random)!);
    expect(veteran.goal.count).toBeGreaterThan(beginner.goal.count);
    expect(beginner.reward).toEqual({ coins: 1_350, premium: 10 });
    // A long one about any dish still fits what the stoves can make.
    expect(specialFor({ ...special, ask: { type: "sell_dish" }, effort: 3 }, player(25), random)).not.toBeNull();
    expect(specialFor({ ...special, effort: 1 }, player(9), random)!.goal.count).toBeLessThan(beginner.goal.count);
  });
});
