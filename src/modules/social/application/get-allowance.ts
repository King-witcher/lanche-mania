import { helpTimes, ratingTimes } from "../domain/neighbor-action";
import { appetiteAllowance, favorsSince, helpAllowance, NO_ALLOWANCE, ordersSince, ratingAllowance } from "../domain/neighbor-limits";
import type { SocialDeps } from "./ports";
import type { AllowanceView } from "./views";

/** `hostId`: null at a café of the game, where there is only food. */
export type GetAllowanceInput = { visitorId: string; hostId: string | null; visitorLevel: number; now: Date };

export async function getAllowance({ actions }: SocialDeps, input: GetAllowanceInput): Promise<AllowanceView> {
  const { visitorId, hostId, visitorLevel, now } = input;
  const [orders, favors] = await Promise.all([
    actions.listOrdersSince(visitorId, ordersSince(now)),
    hostId === null ? [] : actions.listFavorsSince(visitorId, hostId, favorsSince(now)),
  ]);
  const appetite = appetiteAllowance(visitorLevel, orders, now);
  const helps = hostId === null ? NO_ALLOWANCE : helpAllowance(helpTimes(favors), now);
  const ratings = hostId === null ? NO_ALLOWANCE : ratingAllowance(ratingTimes(favors), now);
  return {
    appetiteMax: appetite.max,
    appetiteLeft: appetite.left,
    appetiteRefillAt: appetite.refillAt?.getTime() ?? null,
    helpsMax: helps.max,
    helpsLeft: helps.left,
    helpsRefillAt: helps.refillAt?.getTime() ?? null,
    canRate: ratings.left > 0,
    ratingRefillAt: ratings.left > 0 ? null : (ratings.refillAt?.getTime() ?? null),
  };
}
