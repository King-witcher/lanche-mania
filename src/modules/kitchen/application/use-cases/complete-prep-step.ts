import type { StoveLevel } from "@/modules/catalog";
import { completePrepStep as completePrepStepOn } from "../../domain/stove";
import { loadStove } from "../load";
import type { KitchenDeps } from "../ports";

export type CompletePrepStepInput = { playerId: string; stoveId: string; stoveLevel: StoveLevel; now: Date };

export async function completePrepStep(
  { stoves }: KitchenDeps,
  { playerId, stoveId, stoveLevel, now }: CompletePrepStepInput,
): Promise<{ cookingStarted: boolean }> {
  const stove = await loadStove(stoves, playerId, stoveId);
  const result = completePrepStepOn(stove, stoveLevel, now);
  await stoves.save(playerId, result.stove, now);
  return { cookingStarted: result.cookingStarted };
}
