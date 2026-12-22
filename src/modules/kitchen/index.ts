import "server-only";
import type { Db } from "@/shared/db";
import { chooseRecipe, type ChooseRecipeInput } from "./application/use-cases/choose-recipe";
import { cleanStove, type CleanStoveInput } from "./application/use-cases/clean-stove";
import {
  completePrepStep,
  type CompletePrepStepInput,
} from "./application/use-cases/complete-prep-step";
import {
  consumeServings,
  type ConsumeServingsInput,
} from "./application/use-cases/consume-servings";
import { discardDish, type DiscardDishInput } from "./application/use-cases/discard-dish";
import { discardServings, type DiscardServingsInput } from "./application/use-cases/discard-servings";
import { ensureRemovable, type ApplianceRef } from "./application/use-cases/ensure-removable";
import { getKitchenView } from "./application/use-cases/get-kitchen-view";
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
import type { KitchenDeps } from "./application/ports";
import { SqlCounterRepository } from "./infrastructure/sql-counter-repository";
import { SqlStoveRepository } from "./infrastructure/sql-stove-repository";

/** Kitchen API bound to a db handle (pool or the action's transaction). */
export function kitchen(db: Db) {
  const deps: KitchenDeps = {
    stoves: new SqlStoveRepository(db),
    counters: new SqlCounterRepository(db),
  };
  return {
    registerAppliance: (input: RegisterApplianceInput) => registerAppliance(deps, input),
    ensureRemovable: (input: ApplianceRef) => ensureRemovable(deps, input),
    removeAppliance: (input: ApplianceRef) => removeAppliance(deps, input),
    chooseRecipe: (input: ChooseRecipeInput) => chooseRecipe(deps, input),
    completePrepStep: (input: CompletePrepStepInput) => completePrepStep(deps, input),
    rushCooking: (input: RushCookingInput) => rushCooking(deps, input),
    serveToCounter: (input: ServeToCounterInput) => serveToCounter(deps, input),
    cleanStove: (input: CleanStoveInput) => cleanStove(deps, input),
    discardDish: (input: DiscardDishInput) => discardDish(deps, input),
    discardServings: (input: DiscardServingsInput) => discardServings(deps, input),
    consumeServings: (input: ConsumeServingsInput) => consumeServings(deps, input),
    getKitchenView: (playerId: string) => getKitchenView(deps, playerId),
  };
}

export type Kitchen = ReturnType<typeof kitchen>;

export type { CounterView, KitchenView, StoveView } from "./application/views";
export type { StoveStatus } from "./domain/stove-status";
export type {
  ApplianceRef,
  ChooseRecipeInput,
  CleanStoveInput,
  CompletePrepStepInput,
  ConsumeServingsInput,
  DiscardDishInput,
  DiscardServingsInput,
  RegisterApplianceInput,
  RushCookingInput,
  ServeToCounterInput,
};
export type { ApplianceKind } from "./application/use-cases/register-appliance";
export type { ServingConsumption } from "./application/use-cases/consume-servings";
export type { ServeToCounterResult } from "./application/use-cases/serve-to-counter";
