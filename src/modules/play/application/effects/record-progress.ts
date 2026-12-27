import { findMission, shopKeyOf } from "@/modules/catalog";
import { reputationStars } from "@/modules/dining/client";
import type { ProgressEvent, WorldFacts } from "@/modules/progression";
import type { PlayContext } from "../pipeline/context";
import { playerLevel } from "../lookups/player-level";
import { dishesOnCounters } from "../../domain/servings";

/** Facts goals ("reach level N", "expand to tier T") look at the current world. */
export async function currentWorldFacts(ctx: PlayContext): Promise<WorldFacts> {
  const [level, room, kitchen, { reputation }] = await Promise.all([
    playerLevel(ctx),
    ctx.cafe.getRoomView(ctx.playerId),
    ctx.kitchen.getKitchenView(ctx.playerId),
    ctx.dining.getDiningView(ctx.playerId),
  ]);
  return {
    level,
    expansionTier: room.tier,
    seats: room.seats,
    dishesOnCounters: dishesOnCounters(kitchen),
    comfortLevel: room.comfortLevel,
    stars: Math.floor(reputationStars(reputation)),
    furnitureKeys: [...room.items, ...room.stored].map((piece) => shopKeyOf(piece.furnitureKey)),
  };
}

/**
 * Feeds events to the missions and challenges, re-evaluates fact goals and opens the next
 * missions. Call it with no events after anything that changes one of those facts: the level, the café
 * size, its seats, its comfort, its rating or what is on the counters.
 */
export async function recordProgress(
  ctx: PlayContext,
  events: readonly ProgressEvent[] = [],
): Promise<void> {
  const facts = await currentWorldFacts(ctx);
  const { completedMissionKeys, completedChallenges } = await ctx.progression.recordEvents({
    playerId: ctx.playerId,
    events,
    facts,
    now: ctx.now,
  });
  // Many may finish at once after a night away: one notice, not a pile of them.
  const titles = [...completedMissionKeys.map((key) => findMission(key)?.title ?? key), ...completedChallenges];
  if (titles.length > 1) ctx.notices.push(`${titles.length} missões concluídas!`);
  else if (titles.length === 1) ctx.notices.push(`Missão concluída: ${titles[0]}`);
}
