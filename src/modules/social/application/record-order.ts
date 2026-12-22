import {
  appetiteAllowance,
  assertNeighbors,
  planOrder,
  windowStart,
  type OrderPlan,
} from "../domain/neighbor-limits";
import type { SocialDeps } from "./ports";

export type RecordOrderInput = {
  visitorId: string;
  hostId: string;
  visitorLevel: number;
  recipeKey: string;
  servings: number;
  pricePerServing: number;
  /** Servings on the host's counter right now (after the host's sync). */
  servingsOnCounter: number;
  now: Date;
};

/**
 * Checks the visitor's appetite, logs the order and returns what it costs
 * and grants. Paying, taking the servings and granting XP is `play`'s job.
 * The caller must hold the visitor's café lock, so two orders cannot race
 * past the appetite.
 */
export async function recordOrder({ actions }: SocialDeps, input: RecordOrderInput): Promise<OrderPlan> {
  const { visitorId, hostId, visitorLevel, recipeKey, servings, pricePerServing, servingsOnCounter, now } = input;
  assertNeighbors(visitorId, hostId);
  const appetite = appetiteAllowance(visitorLevel, await actions.listOrdersSince(visitorId, windowStart(now)), now);
  const plan = planOrder(servings, pricePerServing, servingsOnCounter, appetite);
  await actions.insert({
    visitorId,
    hostId,
    kind: "order",
    recipeKey,
    servings: plan.servings,
    coins: plan.coins,
    hostXp: plan.hostXp,
    createdAt: now,
  });
  return plan;
}
