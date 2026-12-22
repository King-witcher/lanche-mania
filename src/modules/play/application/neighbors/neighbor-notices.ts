import { findRecipe } from "@/modules/catalog";
import { formatCoins } from "@/modules/economy/client";
import type { NeighborActionView } from "@/modules/social";
import type { PlayContext } from "../context";
import { servingsText } from "../servings-text";

/**
 * Adds to `ctx.notices` what neighbors did at this player's café since they
 * last looked, and marks it seen (in the action's transaction).
 */
export async function announceNeighborActions(ctx: PlayContext): Promise<void> {
  const actions = await ctx.social.takeUnseenForHost({ hostId: ctx.playerId, now: ctx.now });
  if (actions.length === 0) return;
  const names = new Map((await ctx.identity.listUsers()).map((u) => [u.id, u.displayName]));
  for (const action of actions) ctx.notices.push(noticeFor(action, names.get(action.visitorId) ?? "Um vizinho"));
}

function noticeFor(action: NeighborActionView, name: string): string {
  switch (action.kind) {
    case "order": {
      const dish = findRecipe(action.recipeKey ?? "")?.name ?? "um prato";
      return `${name} comeu ${servingsText(action.servings)} de ${dish} aqui: +${formatCoins(action.coins)} moedas, +${action.hostXp} XP`;
    }
    case "help_prep":
      return `${name} adiantou um preparo na sua cozinha`;
    case "help_clean":
      return `${name} limpou um fogão estragado para você`;
  }
}
