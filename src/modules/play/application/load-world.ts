import type { CafeView } from "@/modules/cafe";
import type { KitchenView } from "@/modules/kitchen";
import { cafeViewOf } from "./cafe-view";
import type { PlayContext } from "./context";

/**
 * Asks at once for the state almost every step of an action looks at. The
 * module APIs remember what they read until they write it, so the steps that
 * follow find it in memory instead of waiting for the database one by one.
 * Must run after the café lock: what was read before it could be outdated.
 */
export async function loadWorld(ctx: PlayContext): Promise<{ cafeView: CafeView; kitchenView: KitchenView }> {
  const { playerId, now } = ctx;
  const [cafeView, kitchenView] = await Promise.all([
    cafeViewOf(ctx),
    ctx.kitchen.getKitchenView(playerId),
    ctx.kitchen.getPantry(playerId),
    ctx.dining.getDiningView(playerId),
    ctx.progression.getProgressView(playerId),
    ctx.progression.getChallengesView(playerId),
    ctx.progression.getXpBoostView(playerId, now),
  ]);
  return { cafeView, kitchenView };
}
