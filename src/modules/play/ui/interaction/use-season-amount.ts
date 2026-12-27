"use client";

import { browserStore, useBrowserValue } from "../kit/browser-store";

/** Servings one click seasons; null for the whole counter. */
export type SeasonAmount = 10 | 50 | null;
export const SEASON_AMOUNTS: readonly SeasonAmount[] = [10, 50, null];

const store = browserStore("lanche-mania:season-amount");
const setAmount = (amount: SeasonAmount) => store.write(String(amount));

/** The last amount the player chose, remembered per browser: the hand bar changes it and the counter card follows. */
export function useSeasonAmount() {
  const stored = useBrowserValue(store);
  return { amount: SEASON_AMOUNTS.find((amount) => String(amount) === stored) ?? null, setAmount };
}
