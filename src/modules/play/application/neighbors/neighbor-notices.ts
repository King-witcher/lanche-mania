import { findRecipe } from "@/modules/catalog";
import { formatCoins } from "@/modules/economy/client";
import type { NeighborActionView } from "@/modules/social";
import type { PlayContext } from "../context";
import { servingsText } from "../servings";

/** A burst of toasts, not a wall of them. */
const MAX_NOTICES = 10;

/**
 * Adds to `ctx.notices` what neighbors did at this player's café since they
 * last looked, and marks it seen (in the action's transaction).
 */
export async function announceNeighborActions(ctx: PlayContext): Promise<void> {
  const actions = await ctx.social.takeUnseenForHost({ hostId: ctx.playerId, now: ctx.now });
  if (actions.length === 0) return;
  const names = new Map((await ctx.identity.listUsers()).map((u) => [u.id, u.displayName]));
  for (const action of mergeOrders(actions).slice(-MAX_NOTICES)) ctx.notices.push(noticeFor(action, names.get(action.visitorId) ?? "Um vizinho"));
}

/** People order one serving at a time: the same dish by the same person is one piece of news. */
export function mergeOrders(actions: readonly NeighborActionView[]): NeighborActionView[] {
  const merged = new Map<string, NeighborActionView>();
  for (const [i, action] of actions.entries()) {
    const key = action.kind === "order" ? `${action.visitorId}|${action.recipeKey}` : String(i);
    const known = merged.get(key);
    merged.set(
      key,
      known ? { ...action, servings: known.servings + action.servings, coins: known.coins + action.coins, hostXp: known.hostXp + action.hostXp } : action,
    );
  }
  return [...merged.values()];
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
    case "rating":
      return `${name} deu 5 estrelas para a sua lanchonete!`;
  }
}
