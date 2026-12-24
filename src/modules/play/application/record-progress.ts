import { findMission, shopKeyOf } from "@/modules/catalog";
import type { ProgressEvent, WorldFacts } from "@/modules/progression";
import type { PlayContext } from "./context";
import { playerLevel } from "./player-level";

/** Facts goals ("reach level N", "expand to tier T") look at the current world. */
export async function currentWorldFacts(ctx: PlayContext): Promise<WorldFacts> {
  const level = await playerLevel(ctx);
  const { tier, seats, items } = await ctx.cafe.getCafeView(ctx.playerId, ctx.now);
  return { level, expansionTier: tier, seats, furnitureKeys: items.map((item) => shopKeyOf(item.furnitureKey)) };
}

/**
 * Feeds events to the missions and challenges, re-evaluates fact goals and opens the next
 * missions. Call it with no events after anything that changes the level, the café size or its seats.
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
