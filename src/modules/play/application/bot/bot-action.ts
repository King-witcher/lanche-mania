import type { Rotation } from "@/modules/catalog";
import type { PlayWork } from "../context";
import { applySurfaceStyle } from "../use-cases/apply-surface-style";
import { buyFurniture } from "../use-cases/buy-furniture";
import { chooseRecipe } from "../use-cases/choose-recipe";
import { claimAllMissions } from "../use-cases/claim-all-missions";
import { cleanStove } from "../use-cases/clean-stove";
import { expandCafe } from "../use-cases/expand-cafe";
import { hireWaiter } from "../use-cases/hire-waiter";
import { improveComfort } from "../use-cases/improve-comfort";
import { moveFurniture } from "../use-cases/move-furniture";
import { readLetter } from "../use-cases/read-letter";
import { rushCooking } from "../use-cases/rush-cooking";
import { serveDish } from "../use-cases/serve-dish";
import { setCafeOpen } from "../use-cases/set-cafe-open";
import { stampLoyaltyCard } from "../use-cases/stamp-loyalty-card";

/** What the bot may do: the same actions a person has on the screen. */
export type BotAction =
  | { type: "open" }
  | { type: "claim_missions" }
  | { type: "stamp_card" }
  | { type: "read_letter"; letterId: string }
  | { type: "clean"; stoveId: string }
  | { type: "serve"; stoveId: string }
  | { type: "cook"; stoveId: string; recipeKey: string }
  | { type: "rush"; stoveId: string }
  | { type: "move"; itemId: string; x: number; y: number; rotation: Rotation }
  | { type: "buy"; furnitureKey: string; x: number; y: number; rotation: Rotation }
  | { type: "use_surface"; surfaceKey: string }
  | { type: "hire" }
  | { type: "expand" }
  | { type: "improve_comfort"; toLevel: number };

/** The use case behind each action, with the same rules and prices as everyone's. */
export function workFor(action: BotAction): PlayWork {
  switch (action.type) {
    case "open":
      return (ctx) => setCafeOpen(ctx, { isOpen: true });
    case "claim_missions":
      return claimAllMissions;
    case "stamp_card":
      return stampLoyaltyCard;
    case "read_letter":
      return (ctx) => readLetter(ctx, action);
    case "clean":
      return (ctx) => cleanStove(ctx, action);
    case "serve":
      return (ctx) => serveDish(ctx, action);
    case "cook":
      return (ctx) => chooseRecipe(ctx, action);
    case "rush":
      return (ctx) => rushCooking(ctx, { stoveId: action.stoveId, amount: "all" });
    case "move":
      return (ctx) => moveFurniture(ctx, action);
    case "buy":
      return (ctx) => buyFurniture(ctx, action);
    case "use_surface":
      return (ctx) => applySurfaceStyle(ctx, action);
    case "hire":
      return hireWaiter;
    case "expand":
      return expandCafe;
    case "improve_comfort":
      return (ctx) => improveComfort(ctx, action);
  }
}
