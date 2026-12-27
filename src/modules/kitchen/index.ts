import "server-only";
import type { Db } from "@/shared/db";
import { chooseRecipe, type ChooseRecipeInput } from "./application/use-cases/choose-recipe";
import { cleanStove, type CleanStoveInput } from "./application/use-cases/clean-stove";
import { discardDish, type DiscardDishInput } from "./application/use-cases/discard-dish";
import { discardServings, type DiscardServingsInput } from "./application/use-cases/discard-servings";
import { ensureRemovable, type ApplianceRef } from "./application/use-cases/ensure-removable";
import { getKitchenView } from "./application/use-cases/get-kitchen-view";
import { previewConsumption, type PreviewConsumptionInput } from "./application/use-cases/preview-consumption";
import {
  registerAppliance,
  type RegisterApplianceInput,
} from "./application/use-cases/register-appliance";
import { removeAppliance } from "./application/use-cases/remove-appliance";
import { rushCooking, type RushCookingInput } from "./application/use-cases/rush-cooking";
import {
  serveToCounter,
  type ServeToCounterInput,
} from "./application/use-cases/serve-to-counter";
import { seasonCounter, type SeasonCounterInput } from "./application/use-cases/season-counter";
import { serveNeighbor, type ServeNeighborInput } from "./application/use-cases/serve-neighbor";
import { stockPantry, type StockPantryInput } from "./application/use-cases/stock-pantry";
import { applyPotion, type ApplyPotionInput } from "./application/use-cases/apply-potion";
import type { KitchenDeps } from "./application/ports";
import type { Pantry } from "./domain/pantry";
import { SqlCounterRepository } from "./infrastructure/sql-counter-repository";
import { SqlPantryRepository } from "./infrastructure/sql-pantry-repository";
import { SqlStoveRepository } from "./infrastructure/sql-stove-repository";

/** Kitchen API bound to a db handle (pool or the action's transaction). */
export function kitchen(db: Db) {
  return kitchenOver({
    stoves: new SqlStoveRepository(db),
    counters: new SqlCounterRepository(db),
    pantries: new SqlPantryRepository(db),
  });
}

/** The same API over any repositories: the tests of `play` keep them in memory. */
export function kitchenOver(deps: KitchenDeps) {
  return {
    registerAppliance: (input: RegisterApplianceInput) => registerAppliance(deps, input),
    ensureRemovable: (input: ApplianceRef) => ensureRemovable(deps, input),
    removeAppliance: (input: ApplianceRef) => removeAppliance(deps, input),
    chooseRecipe: (input: ChooseRecipeInput) => chooseRecipe(deps, input),
    rushCooking: (input: RushCookingInput) => rushCooking(deps, input),
    serveToCounter: (input: ServeToCounterInput) => serveToCounter(deps, input),
    cleanStove: (input: CleanStoveInput) => cleanStove(deps, input),
    discardDish: (input: DiscardDishInput) => discardDish(deps, input),
    discardServings: (input: DiscardServingsInput) => discardServings(deps, input),
    previewConsumption: (input: PreviewConsumptionInput) => previewConsumption(deps, input),
    serveNeighbor: (input: ServeNeighborInput) => serveNeighbor(deps, input),
    getKitchenView: (playerId: string) => getKitchenView(deps, playerId),
    getPantry: (playerId: string): Promise<Pantry> => deps.pantries.find(playerId),
    stockPantry: (input: StockPantryInput) => stockPantry(deps, input),
    applyPotion: (input: ApplyPotionInput) => applyPotion(deps, input),
    seasonCounter: (input: SeasonCounterInput) => seasonCounter(deps, input),
  };
}

export type Kitchen = ReturnType<typeof kitchen>;

export type { CounterView, KitchenView, StoveView } from "./application/views";
export type { KitchenDeps } from "./application/ports";
export type { Counter } from "./domain/counter";
export type { Pantry } from "./domain/pantry";
export type { SoldServings } from "./domain/seasoning";
export type { StoveStatus } from "./domain/stove-status";
export type {
  ApplianceRef,
  ChooseRecipeInput,
  CleanStoveInput,
  DiscardDishInput,
  DiscardServingsInput,
  PreviewConsumptionInput,
  RegisterApplianceInput,
  RushCookingInput,
  SeasonCounterInput,
  ServeNeighborInput,
  ServeToCounterInput,
  StockPantryInput,
  ApplyPotionInput,
};
export type { ApplianceKind } from "./application/use-cases/register-appliance";
export type { ConsumptionPreview, ServingConsumption } from "./application/use-cases/preview-consumption";
export type { ServeToCounterResult } from "./application/use-cases/serve-to-counter";
