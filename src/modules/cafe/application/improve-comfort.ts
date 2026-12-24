import type { Price } from "@/modules/catalog";
import { nextComfort } from "../domain";
import { requireCafe } from "./load-cafe";
import type { CafeDeps } from "./ports";

/** `toLevel` is the comfort level the player saw and confirmed. */
export type ImproveComfortInput = { playerId: string; toLevel: number; playerLevel: number; now: Date };

/** `price` is returned so `play` can debit it in the same transaction. */
export type ImproveComfortResult = { newLevel: number; price: Price };

export async function improveComfort(deps: CafeDeps, input: ImproveComfortInput): Promise<ImproveComfortResult> {
  const { playerId, toLevel, playerLevel, now } = input;
  const cafe = await requireCafe(deps, playerId);
  const next = nextComfort(cafe.comfortLevel, toLevel, playerLevel);
  await deps.cafes.updateComfort(playerId, next.level, now);
  return { newLevel: next.level, price: next.price };
}
