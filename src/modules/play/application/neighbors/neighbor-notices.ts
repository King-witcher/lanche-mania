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
  for (const action of mergeActions(actions).slice(-MAX_NOTICES)) ctx.notices.push(noticeFor(action, names.get(action.visitorId) ?? "Um vizinho"));
}

type News = NeighborActionView & { times: number };

/** People order one serving and clean one mess at a time: the same dish, or all the cleaning, by the same person is one piece of news. */
export function mergeActions(actions: readonly NeighborActionView[]): News[] {
  const merged = new Map<string, News>();
  for (const [i, action] of actions.entries()) {
    const isRepeated = action.kind === "order" || action.kind === "help_mess";
    const key = isRepeated ? `${action.visitorId}|${action.kind}|${action.recipeKey}` : String(i);
    const known = merged.get(key) ?? { servings: 0, coins: 0, hostXp: 0, times: 0 };
    merged.set(key, {
      ...action,
      servings: known.servings + action.servings,
      coins: known.coins + action.coins,
      hostXp: known.hostXp + action.hostXp,
      times: known.times + 1,
    });
  }
  return [...merged.values()];
}

function noticeFor(action: News, name: string): string {
  switch (action.kind) {
    case "order": {
      const dish = findRecipe(action.recipeKey ?? "")?.name ?? "um prato";
      return `${name} comeu ${servingsText(action.servings)} de ${dish} aqui: +${formatCoins(action.coins)} moedas, +${action.hostXp} XP`;
    }
    case "help_prep":
      return `${name} adiantou um preparo na sua cozinha`;
    case "help_clean":
      return `${name} limpou um fogão estragado para você`;
    case "help_mess":
      return `${name} limpou ${action.times === 1 ? "uma sujeira" : `${action.times} sujeiras`} na sua lanchonete`;
    case "rating":
      return `${name} deu 5 estrelas para a sua lanchonete!`;
  }
}
