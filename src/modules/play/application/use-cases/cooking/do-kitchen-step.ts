import type { RecipeKey } from "@/modules/catalog";
import type { KitchenErrorCode } from "@/modules/kitchen/client";
import { ensure } from "@/shared/kernel";
import type { PlayContext } from "../../pipeline/context";
import { chooseRecipe, type ChooseRecipeArgs } from "./choose-recipe";
import { cleanStove } from "./clean-stove";
import { serveDish } from "./serve-dish";
import type { StoveArgs } from "./stove-args";

/** One thing the player does at a stove when filling or emptying the whole kitchen. */
export type KitchenStep = ({ type: "cook" } & ChooseRecipeArgs) | ({ type: "serve" | "clean" } & StoveArgs & Batch);

/** The dish the player saw there. Sent again because the answer was lost, a step must not take the next one cooked on the same stove. */
type Batch = { recipeKey: RecipeKey; readyAt: number };

const stoveEmpty: KitchenErrorCode = "kitchen.stove_empty";

export async function doKitchenStep(ctx: PlayContext, step: KitchenStep): Promise<void> {
  if (step.type === "cook") return chooseRecipe(ctx, step);
  const { stoves } = await ctx.kitchen.getKitchenView(ctx.playerId);
  const stove = stoves.find(({ id }) => id === step.stoveId);
  ensure(stove?.recipeKey === step.recipeKey && stove.readyAt === step.readyAt, stoveEmpty);
  return step.type === "serve" ? serveDish(ctx, step) : cleanStove(ctx, step);
}
