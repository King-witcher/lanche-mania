import { type CafeView, seating } from "@/modules/cafe/client";
import {
  dishesForStars,
  type FurnitureKind,
  findComfort,
  findExpansion,
  findFurniture,
  findRecipe,
  HIGH_RATING_STARS,
  type Mission,
  type MissionGoal,
  POTIONS,
  type Price,
  SEASONINGS,
  type Supply,
  seasoningBonus,
  waiterHirePrice,
  xpToReachLevel,
} from "@/modules/catalog";
import { formatStars, hasHighRating } from "@/modules/dining/client";
import { quantityOf } from "@/modules/kitchen/client";
import { missionUnlockLevel } from "@/modules/progression/client";
import { dishesOnCounters, servingsOnCounters, servingsText } from "../../domain/servings";
import type { GameSnapshot } from "../../application/contracts/snapshot";
import type { ShopSection } from "../interaction/overlay";
import { supplyTargets } from "../interaction/supply-targets";
import { cheapestPrice } from "./cheapest-price";
import { cookStep } from "./cook-step";
import { buyMore, coinsShort, oneOf, xpShort } from "./guide-text";
import type { GuideTarget, NextStep } from "./guide-types";

/** What to do right now to move this mission forward, from the state of the café. */
export function nextStep(mission: Mission, snapshot: GameSnapshot, nowMs: number): NextStep {
  const { goal } = mission;
  const view = snapshot.progress.missions.find((m) => m.key === mission.key);
  if (view?.completed) return { text: "Missão concluída! Resgate a recompensa.", target: { kind: "panel", panel: "missions" } };

  const needed = missionUnlockLevel(goal);
  if (needed > snapshot.progress.level) return levelStep(snapshot, nowMs, needed);

  const remaining = Math.max(1, view ? view.target - view.progress : 1);
  switch (goal.type) {
    case "cook_recipe": {
      const wanted = goal.recipeKey ? findRecipe(goal.recipeKey) : undefined;
      const started = snapshot.kitchen.stoves.some((stove) => stove.recipeKey === wanted?.key);
      const missing = (wanted?.cost ?? 0) - snapshot.wallet.coins;
      if (wanted && !started && missing > 0) return keepSelling(snapshot, nowMs, coinsShort(missing, wanted.name));
      const choose = `Toque no fogão e escolha ${wanted?.name ?? "um prato"}.`;
      return cookStep(snapshot, nowMs, { wanted, batches: remaining, choose });
    }
    case "cook_variety":
      return cookStep(snapshot, nowMs, { choose: "Toque no fogão e escolha um prato com o selo Novo." });
    case "have_menu":
      return menuStep(snapshot, nowMs, goal.count);
    case "serve_customers":
      return serveStep(snapshot, nowMs);
    case "serve_with_high_rating":
      // Once it is high, it only takes a customer.
      return hasHighRating(snapshot.dining.reputation) ? serveStep(snapshot, nowMs) : ratingStep(snapshot, nowMs, HIGH_RATING_STARS);
    case "reach_stars":
      return ratingStep(snapshot, nowMs, goal.stars);
    case "reach_level":
      return levelStep(snapshot, nowMs, goal.level);
    case "buy_furniture":
    case "place_decor":
      return furnitureStep(goal, snapshot, nowMs, remaining);
    case "have_seats":
      return seatStep(goal, snapshot, nowMs, remaining);
    case "hire_waiter": {
      const price: Price = { currency: "coins", amount: waiterHirePrice(snapshot.dining.waiters.length) };
      const text = "Abra a Loja em Melhorias e contrate mais um garçom.";
      return purchaseStep(snapshot, nowMs, { price, what: "mais um garçom", text, target: { kind: "shop", section: "staff" } });
    }
    case "expand_cafe": {
      const price = findExpansion(snapshot.cafe.tier + 1)?.prices.find(({ currency }) => currency === "coins");
      const text = "Abra a Loja em Melhorias e amplie a sala.";
      return purchaseStep(snapshot, nowMs, { price, what: "ampliar", text, target: { kind: "shop", section: "expansion" } });
    }
    case "improve_comfort": {
      // They are bought in order: whatever the goal, what comes now is the one after the last bought.
      const price = findComfort(snapshot.cafe.comfortLevel + 1)?.price;
      const text = "Abra a Loja em Melhorias e compre a próxima melhoria de conforto.";
      return purchaseStep(snapshot, nowMs, {
        price,
        what: "a próxima melhoria de conforto",
        text,
        target: { kind: "shop", section: "comfort" },
      });
    }
    case "season_servings":
      return seasonStep(snapshot, nowMs);
    case "use_potions":
      return potionStep(snapshot, nowMs);
  }
}

/** Shop section that sells what the mission asks for. Chairs need a table first when every side is taken, and each dish of a menu, its counter. */
export function missionShopSection(goal: MissionGoal, cafe: CafeView): ShopSection | null {
  switch (goal.type) {
    case "buy_furniture":
      return goal.kind ?? "chair";
    case "have_seats":
      return tablesAreFull(cafe) ? "table" : "chair";
    case "place_decor":
      return "decor";
    case "have_menu":
      return countersIn(cafe) < goal.count ? "counter" : null;
    case "serve_with_high_rating":
      return countersIn(cafe) < dishesForStars(HIGH_RATING_STARS) ? "counter" : null;
    case "reach_stars":
      return countersIn(cafe) < dishesForStars(goal.stars) ? "counter" : null;
    case "hire_waiter":
      return "staff";
    case "expand_cafe":
      return "expansion";
    case "improve_comfort":
      return "comfort";
    case "season_servings":
      return "seasoning";
    case "use_potions":
      return "potion";
    default:
      return null;
  }
}

function furnitureStep(
  goal: Extract<MissionGoal, { type: "buy_furniture" | "place_decor" }>,
  snapshot: GameSnapshot,
  nowMs: number,
  remaining: number,
): NextStep {
  const kind: FurnitureKind = goal.type === "place_decor" ? "decor" : (goal.kind ?? "chair");
  return buyStep(kind, `${buyMore(kind, remaining)} na Loja.`, snapshot, nowMs);
}

/** A chair in the wrong place is a seat already paid for: that one comes before buying another. */
function seatStep(goal: MissionGoal, snapshot: GameSnapshot, nowMs: number, remaining: number): NextStep {
  const idle = [...seating(snapshot.cafe).chairs.values()].find(({ seat }) => !seat);
  if (idle)
    return {
      text: "Esta cadeira não conta como lugar: encoste em uma mesa, virada para ela.",
      target: { kind: "chair", itemId: idle.chairId },
    };
  if (missionShopSection(goal, snapshot.cafe) === "table")
    return buyStep("table", "As mesas estão cheias: compre mais uma mesa na Loja.", snapshot, nowMs);
  return buyStep("chair", `${buyMore("chair", remaining)} na Loja.`, snapshot, nowMs);
}

function buyStep(kind: FurnitureKind, text: string, snapshot: GameSnapshot, nowMs: number): NextStep {
  return purchaseStep(snapshot, nowMs, {
    price: cheapestPrice(kind, snapshot.progress.level),
    what: oneOf(kind),
    text,
    target: { kind: "shop", section: kind },
  });
}

const countersIn = ({ items }: CafeView) => items.filter(({ kind }) => kind === "counter").length;

/** Different dishes for sale at the same time: a counter for each, and then something none of them has. */
function menuStep(snapshot: GameSnapshot, nowMs: number, dishes: number): NextStep {
  const { counters } = snapshot.kitchen;
  const moreCounters = dishes - counters.length;
  if (moreCounters > 0) return buyStep("counter", `${buyMore("counter", moreCounters)} na Loja.`, snapshot, nowMs);
  return cookStep(snapshot, nowMs, {
    counts: (recipeKey) => !counters.some((counter) => counter.recipeKey === recipeKey),
    batches: dishes - dishesOnCounters(snapshot.kitchen),
    different: true,
    choose: "Toque no fogão e escolha um prato diferente dos que já tem.",
  });
}

/** The rating follows the menu, little by little. */
function ratingStep(snapshot: GameSnapshot, nowMs: number, stars: number): NextStep {
  const dishes = dishesForStars(stars);
  if (dishesOnCounters(snapshot.kitchen) < dishes) return menuStep(snapshot, nowMs, dishes);
  return { text: `Nota da casa: ${formatStars(snapshot.dining.reputation)}. Com esse cardápio no balcão, ela sobe aos poucos.`, target: null };
}

/** Buy a jar, have a dish it goes on in a counter, and put it there. */
function seasonStep(snapshot: GameSnapshot, nowMs: number): NextStep {
  const jars = SEASONINGS.filter(({ key }) => quantityOf(snapshot.pantry, key) > 0);
  if (jars.length === 0) return buySupplyStep(snapshot, nowMs, SEASONINGS, "um pote de");

  const usable = jars.find((jar) => hasTarget(jar, snapshot, nowMs));
  if (usable) return { text: `Pegue ${usable.name} na Despensa e toque em um balcão destacado.`, target: PANTRY };
  const counts = (recipeKey: string) => {
    const dish = findRecipe(recipeKey);
    return dish !== undefined && jars.some((jar) => seasoningBonus(jar, dish) > 0);
  };
  const dish = jars[0].course === "savory" ? "um prato salgado" : "um doce";
  return cookStep(snapshot, nowMs, { counts, batches: 1, choose: `Toque no fogão e escolha ${dish} para temperar.` });
}

/** Buy a potion, have something cooking, and put it there. */
function potionStep(snapshot: GameSnapshot, nowMs: number): NextStep {
  const potions = POTIONS.filter(({ key }) => quantityOf(snapshot.pantry, key) > 0);
  if (potions.length === 0) return buySupplyStep(snapshot, nowMs, POTIONS, "uma");

  const usable = potions.find((potion) => hasTarget(potion, snapshot, nowMs));
  if (usable) return { text: `Pegue a ${usable.name} na Despensa e toque em um fogão destacado.`, target: PANTRY };
  return cookStep(snapshot, nowMs, { choose: "Toque no fogão e escolha um prato demorado para apressar." });
}

const PANTRY: GuideTarget = { kind: "panel", panel: "pantry" };

const hasTarget = (supply: Supply, { kitchen }: GameSnapshot, nowMs: number) =>
  Object.keys(supplyTargets(supply, kitchen, nowMs)).length > 0;

/** The first one of its kind is also the cheapest. */
function buySupplyStep(snapshot: GameSnapshot, nowMs: number, [{ name, kind, price }]: readonly Supply[], amount: string): NextStep {
  const what = `${amount} ${name}`;
  const text = `Compre ${what} na Loja, em Despensa.`;
  return purchaseStep(snapshot, nowMs, { price, what, text, target: { kind: "shop", section: kind } });
}

type Purchase = { price: Price | undefined; what: string; text: string; target: GuideTarget };

function purchaseStep(snapshot: GameSnapshot, nowMs: number, { price, what, text, target }: Purchase): NextStep {
  const missing = price?.currency === "coins" ? price.amount - snapshot.wallet.coins : 0;
  return missing > 0 ? keepSelling(snapshot, nowMs, coinsShort(missing, what)) : { text, target };
}

function levelStep(snapshot: GameSnapshot, nowMs: number, level: number): NextStep {
  return keepSelling(snapshot, nowMs, xpShort(Math.max(1, xpToReachLevel(level) - snapshot.progress.xp), level));
}

/** Coins and XP both come from selling: with an empty counter, that starts in the kitchen. */
function keepSelling(snapshot: GameSnapshot, nowMs: number, what: string): NextStep {
  if (servingsOnCounters(snapshot.kitchen) > 0) return { text: `${what}: continue servindo.`, target: null };
  const { text, target } = cookStep(snapshot, nowMs, { choose: "Toque no fogão e escolha um prato." });
  return { text: `${what}. ${text}`, target };
}

function serveStep(snapshot: GameSnapshot, nowMs: number): NextStep {
  const servings = servingsOnCounters(snapshot.kitchen);
  if (servings === 0) return cookStep(snapshot, nowMs, { choose: "O balcão está vazio: toque no fogão e escolha um prato." });
  if (snapshot.dining.customersServedTotal === 0)
    return { text: "O primeiro cliente já está a caminho: fique de olho na porta!", target: null };
  return { text: `Os garçons estão servindo: ${servingsText(servings)} no balcão.`, target: null };
}

/** A table takes one chair per tile of its outline. */
export function tablesAreFull({ items }: CafeView): boolean {
  const sides = items
    .filter((item) => item.kind === "table")
    .reduce((sum, item) => {
      const size = findFurniture(item.furnitureKey)?.size;
      return size ? sum + 2 * (size.width + size.depth) : sum;
    }, 0);
  return items.filter((item) => item.kind === "chair").length >= sides;
}
