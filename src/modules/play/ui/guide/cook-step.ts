import { findRecipe, RECIPES, type Recipe, type RecipeKey, recipeAtStove } from "@/modules/catalog";
import { formatDuration, hasCounterFor, msUntilReady, type StoveView, stoveStatusAt } from "@/modules/kitchen/client";
import type { GameSnapshot } from "../../application/contracts/snapshot";
import { stoveLevelIn } from "../../domain/stove-level";
import { coinsShort } from "./guide-text";
import type { NextStep } from "./guide-types";

type CookGoal = {
  /** Only this dish counts; any dish when omitted. */
  wanted?: Recipe;
  /** Which dishes count, when several do. */
  counts?: (recipeKey: RecipeKey) => boolean;
  /** Batches still to be served: enough of them on the stoves means waiting. */
  batches?: number;
  /** Each of those has to be of another dish. */
  different?: boolean;
  /** What to do at an empty stove. */
  choose: string;
};

/** What to do in the kitchen now, from the most urgent: serve, start a dish, clean, wait. */
export function cookStep(
  snapshot: GameSnapshot,
  nowMs: number,
  { wanted, counts = (key) => !wanted || key === wanted.key, batches = Infinity, different = false, choose }: CookGoal,
): NextStep {
  const { counters } = snapshot.kitchen;
  const stoves = snapshot.kitchen.stoves.map((stove) => ({ stove, status: stoveStatusAt(stove, nowMs) }));
  const busy = stoves.filter(({ status }) => status !== "empty" && status !== "spoiled");
  const counting = busy.filter(({ stove }) => stove.recipeKey !== null && counts(stove.recipeKey));
  const started = different ? new Set(counting.map(({ stove }) => stove.recipeKey)).size : counting.length;
  const needsMore = started < batches;

  const tend = (dishes: typeof busy): NextStep | null => {
    const ready = dishes.find(({ stove, status }) => status === "ready" && hasCounterFor(counters, stove.recipeKey!));
    return ready ? atStove(ready.stove, `${dishName(ready.stove)}: toque no fogão para servir no balcão.`) : null;
  };
  const wait = (dishes: typeof busy, say: (stove: StoveView, time: string) => string): NextStep | null => {
    const cooking = dishes.filter(({ status }) => status === "cooking").map(({ stove }) => stove);
    if (cooking.length === 0) return null;
    const first = cooking.reduce((a, b) => (b.readyAt! < a.readyAt! ? b : a));
    return { text: say(first, formatDuration(msUntilReady(first, nowMs) ?? 0)), target: null };
  };

  const tended = tend(counting);
  if (tended) return tended;

  const empty = stoves.find(({ status }) => status === "empty");
  if (needsMore && empty) {
    const level = stoveLevelIn(snapshot.cafe, empty.stove.id);
    const cost = Math.min(...RECIPES.filter(({ key }) => counts(key)).map((recipe) => recipeAtStove(recipe, level).cost));
    const missing = cost - snapshot.wallet.coins;
    if (missing > 0) return { text: `${coinsShort(missing, wanted?.name ?? "cozinhar")}.`, target: null };
    return atStove(empty.stove, choose);
  }
  const spoiled = stoves.find(({ status }) => status === "spoiled");
  if (needsMore && spoiled) return atStove(spoiled.stove, "O prato estragou: toque no fogão para limpar.");

  return (
    wait(counting, (stove, time) => `${dishName(stove)} fica pronto em ${time}.`) ??
    (counting.length > 0 ? noCounter(counting[0].stove) : null) ??
    // Every stove is busy with dishes that do not count: free one.
    tend(busy) ??
    wait(busy, (_, time) => `Os fogões estão ocupados: um termina em ${time}.`) ??
    (busy.length > 0 ? noCounter(busy[0].stove) : { text: choose, target: null })
  );
}

const atStove = ({ id: stoveId }: StoveView, text: string): NextStep => ({ text, target: { kind: "stove", stoveId } });

const dishName = (stove: StoveView) => (stove.recipeKey && findRecipe(stove.recipeKey)?.name) || "O prato";

const noCounter = (stove: StoveView): NextStep => ({
  text: `${dishName(stove)} espera um balcão livre: os de agora têm outro prato.`,
  target: null,
});
