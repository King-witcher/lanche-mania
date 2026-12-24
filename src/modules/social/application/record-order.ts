import {
  appetiteAllowance,
  assertNeighbors,
  ordersSince,
  planOrder,
  type OrderPlan,
} from "../domain/neighbor-limits";
import type { SocialDeps } from "./ports";

export type RecordOrderInput = {
  visitorId: string;
  /** Null at a café of the game, which nobody plays: what is paid goes to no one. */
  hostId: string | null;
  visitorLevel: number;
  hostLevel: number;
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
  const { visitorId, hostId, visitorLevel, recipeKey, now } = input;
  assertNeighbors(visitorId, hostId);
  const appetite = appetiteAllowance(visitorLevel, await actions.listOrdersSince(visitorId, ordersSince(now)), now);
  const plan = planOrder(input, appetite);
  await actions.insert({
    visitorId,
    hostId,
    kind: "order",
    recipeKey,
    servings: plan.servings,
    coins: hostId === null ? 0 : plan.coins,
    hostXp: hostId === null ? 0 : plan.hostXp,
    messSlot: null,
    createdAt: now,
  });
  return plan;
}
