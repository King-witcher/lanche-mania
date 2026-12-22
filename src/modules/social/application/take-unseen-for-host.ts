import type { SocialDeps } from "./ports";
import type { NeighborActionView } from "./views";

/** Enough for a burst of toasts; anything older stays logged but is not announced. */
const MAX_NOTICES = 10;

export type TakeUnseenInput = { hostId: string; now: Date };

/** What neighbors did at the host's café since the host last looked. Marks them seen. */
export async function takeUnseenForHost(
  { actions }: SocialDeps,
  { hostId, now }: TakeUnseenInput,
): Promise<NeighborActionView[]> {
  const rows = await actions.takeUnseen(hostId, now, MAX_NOTICES);
  return rows.map((a) => ({
    visitorId: a.visitorId,
    kind: a.kind,
    recipeKey: a.recipeKey,
    servings: a.servings,
    coins: a.coins,
    hostXp: a.hostXp,
    createdAt: a.createdAt.getTime(),
  }));
}
