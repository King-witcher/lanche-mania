import { appetiteAllowance, helpAllowance, windowStart } from "../domain/neighbor-limits";
import type { SocialDeps } from "./ports";
import type { AllowanceView } from "./views";

export type GetAllowanceInput = { visitorId: string; hostId: string; visitorLevel: number; now: Date };

export async function getAllowance({ actions }: SocialDeps, input: GetAllowanceInput): Promise<AllowanceView> {
  const { visitorId, hostId, visitorLevel, now } = input;
  const since = windowStart(now);
  const [orders, recentHelps] = await Promise.all([
    actions.listOrdersSince(visitorId, since),
    actions.listHelpsSince(visitorId, hostId, since),
  ]);
  const appetite = appetiteAllowance(visitorLevel, orders, now);
  const helps = helpAllowance(recentHelps, now);
  return {
    appetiteMax: appetite.max,
    appetiteLeft: appetite.left,
    appetiteRefillAt: appetite.refillAt?.getTime() ?? null,
    helpsMax: helps.max,
    helpsLeft: helps.left,
    helpsRefillAt: helps.refillAt?.getTime() ?? null,
  };
}
