import { helpTimes, ratingTimes } from "../domain/neighbor-action";
import { appetiteAllowance, favorsSince, helpAllowance, ordersSince, ratingAllowance } from "../domain/neighbor-limits";
import type { SocialDeps } from "./ports";
import type { AllowanceView } from "./views";

export type GetAllowanceInput = { visitorId: string; hostId: string; visitorLevel: number; now: Date };

export async function getAllowance({ actions }: SocialDeps, input: GetAllowanceInput): Promise<AllowanceView> {
  const { visitorId, hostId, visitorLevel, now } = input;
  const [orders, favors] = await Promise.all([
    actions.listOrdersSince(visitorId, ordersSince(now)),
    actions.listFavorsSince(visitorId, hostId, favorsSince(now)),
  ]);
  const appetite = appetiteAllowance(visitorLevel, orders, now);
  const helps = helpAllowance(helpTimes(favors), now);
  const ratings = ratingAllowance(ratingTimes(favors), now);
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
