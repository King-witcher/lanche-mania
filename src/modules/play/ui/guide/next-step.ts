import {
  findExpansion,
  findFurniture,
  findRecipe,
  FURNITURE,
  waiterHirePrice,
  xpToReachLevel,
  type FurnitureKind,
  type Mission,
  type MissionGoal,
  type Price,
} from "@/modules/catalog";
import type { CafeView } from "@/modules/cafe/client";
import { stoveStatusAt } from "@/modules/kitchen/client";
import { missionUnlockLevel } from "@/modules/progression/client";
import { servingsOnCounters, servingsText } from "../../application/servings";
import type { GameSnapshot } from "../../application/snapshot";
import type { ShopSection } from "../interaction/overlay";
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
    case "serve_customers":
      return serveStep(snapshot, nowMs, remaining);
    case "reach_level":
      return levelStep(snapshot, nowMs, goal.level);
    case "buy_furniture":
    case "place_decor":
      return furnitureStep(goal, snapshot, nowMs, remaining);
    case "hire_waiter": {
      const price: Price = { currency: "coins", amount: waiterHirePrice(snapshot.dining.waiters.length) };
      const text = "Abra Equipe e contrate mais um garçom.";
      return purchaseStep(snapshot, nowMs, { price, what: "mais um garçom", text, target: { kind: "panel", panel: "staff" } });
    }
    case "expand_cafe": {
      const price = findExpansion(snapshot.cafe.tier + 1)?.price;
      const text = "Abra a Loja em Ampliação e amplie a sala.";
      return purchaseStep(snapshot, nowMs, { price, what: "ampliar", text, target: { kind: "shop", section: "expansion" } });
    }
  }
}

/** Shop section that sells what the mission asks for. Chairs need a table first when every side is taken. */
export function missionShopSection(goal: MissionGoal, cafe: CafeView): ShopSection | null {
  switch (goal.type) {
    case "buy_furniture":
      return goal.kind === "chair" && tablesAreFull(cafe) ? "table" : (goal.kind ?? "chair");
    case "place_decor":
      return "decor";
    case "expand_cafe":
      return "expansion";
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
  const asked: FurnitureKind = goal.type === "place_decor" ? "decor" : (goal.kind ?? "chair");
  const needsTable = asked === "chair" && missionShopSection(goal, snapshot.cafe) === "table";
  const kind = needsTable ? "table" : asked;
  const text = needsTable ? "As mesas estão cheias: compre mais uma mesa na Loja." : `${buyMore(kind, remaining)} na Loja.`;
  return purchaseStep(snapshot, nowMs, {
    price: cheapestPrice(kind, snapshot.progress.level),
    what: oneOf(kind),
    text,
    target: { kind: "shop", section: kind },
  });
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
  if (isClosedWithFood(snapshot)) return { text: `${what}. ${OPEN_UP}`, target: { kind: "door" } };
  if (servingsOnCounters(snapshot.kitchen) > 0) return { text: `${what}: continue servindo.`, target: null };
  const { text, target } = cookStep(snapshot, nowMs, { choose: "Toque no fogão e escolha um prato." });
  return { text: `${what}. ${text}`, target };
}

function serveStep(snapshot: GameSnapshot, nowMs: number, remaining: number): NextStep {
  if (isClosedWithFood(snapshot)) return { text: OPEN_UP, target: { kind: "door" } };
  const servings = servingsOnCounters(snapshot.kitchen);
  if (servings === 0) return cookStep(snapshot, nowMs, { choose: "O balcão está vazio: toque no fogão e escolha um prato." });

  const text = `Os garçons estão servindo: ${servingsText(servings)} no balcão.`;
  const idleStove = snapshot.kitchen.stoves.some((stove) => stoveStatusAt(stove, nowMs) === "empty");
  return { text: servings < remaining && idleStove ? `${text} Já deixe outro prato no fogão.` : text, target: null };
}

/** With nothing to sell, cooking comes first; opening is the next step. */
const isClosedWithFood = (snapshot: GameSnapshot) => !snapshot.dining.opening.isOpen && servingsOnCounters(snapshot.kitchen) > 0;
const OPEN_UP = "A lanchonete está fechada: toque na porta para abrir.";

function cheapestPrice(kind: FurnitureKind, level: number): Price | undefined {
  return FURNITURE.filter((f) => f.kind === kind && f.unlockLevel <= level && f.price.currency === "coins")
    .map((f) => f.price)
    .sort((a, b) => a.amount - b.amount)[0];
}

/** A table takes one chair per tile of its outline. */
function tablesAreFull({ items }: CafeView): boolean {
  const sides = items
    .filter((item) => item.kind === "table")
    .reduce((sum, item) => {
      const size = findFurniture(item.furnitureKey)?.size;
      return size ? sum + 2 * (size.width + size.depth) : sum;
    }, 0);
  return items.filter((item) => item.kind === "chair").length >= sides;
}
