import { findRecipe } from "@/modules/catalog";
import { formatCoins } from "@/modules/economy/client";
import type { OrderPlan, RecordOrderInput } from "@/modules/social";
import type { PlayContext } from "../pipeline/context";
import { grantXpWithRewards } from "../effects/grant-xp-with-rewards";
import { playerLevel } from "../lookups/player-level";
import { servingsText } from "../../domain/servings";

export type MealOut = Pick<
  RecordOrderInput,
  "hostId" | "hostLevel" | "recipeKey" | "servings" | "pricePerServing" | "servingsOnCounter"
> & {
  hostName: string;
};

/** The visitor's side of an order at any neighbor's (GDD §12): the appetite, the bill and the XP. The caller holds their café's lock. */
export async function eatOut(visitor: PlayContext, { hostName, ...order }: MealOut): Promise<OrderPlan> {
  const { playerId, now } = visitor;
  const { recipeKey } = order;
  const plan = await visitor.social.recordOrder({ ...order, visitorId: playerId, visitorLevel: await playerLevel(visitor), now });
  await visitor.economy.debit({ playerId, currency: "coins", amount: plan.coins, reason: "neighbor_order", ref: recipeKey, now });
  await grantXpWithRewards(visitor, plan.visitorXp, [{ type: "ate_at_neighbor", servings: plan.servings }]);

  const dish = findRecipe(recipeKey)?.name ?? "prato";
  visitor.notices.push(
    `Você pediu ${servingsText(plan.servings)} de ${dish} na lanchonete de ${hostName}: ` +
      `−${formatCoins(plan.coins)} moedas, +${plan.visitorXp} XP`,
  );
  return plan;
}
