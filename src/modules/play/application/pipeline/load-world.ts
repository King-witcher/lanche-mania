import type { CafeView } from "@/modules/cafe";
import type { KitchenView } from "@/modules/kitchen";
import { cafeViewOf } from "../lookups/cafe-view";
import type { PlayContext } from "./context";

export type Hall = { cafeView: CafeView; kitchenView: KitchenView };

/**
 * Asks at once for the state almost every step of an action looks at. The
 * module APIs remember what they read until they write it, so the steps that
 * follow find it in memory instead of waiting for the database one by one.
 * Must run after the café lock: what was read before it could be outdated.
 */
export async function loadWorld(ctx: PlayContext): Promise<Hall> {
  const { playerId } = ctx;
  const [hall] = await Promise.all([
    loadHall(ctx),
    ctx.kitchen.getPantry(playerId),
    ctx.progression.getProgressView(playerId),
    ctx.progression.getChallengesView(playerId),
  ]);
  return hall;
}

/** The part of it that the customers depend on: all that a visitor's look needs. */
export async function loadHall(ctx: PlayContext): Promise<Hall> {
  const { playerId, now } = ctx;
  const [cafeView, kitchenView] = await Promise.all([
    cafeViewOf(ctx),
    ctx.kitchen.getKitchenView(playerId),
    ctx.dining.getDiningView(playerId),
    ctx.progression.getLevel(playerId),
    ctx.progression.getXpBoostView(playerId, now),
  ]);
  return { cafeView, kitchenView };
}
