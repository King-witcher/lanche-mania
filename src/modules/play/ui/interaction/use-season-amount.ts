"use client";

import { useSyncExternalStore } from "react";

/** Servings one click seasons; null for the whole counter. */
export type SeasonAmount = 10 | 50 | null;
export const SEASON_AMOUNTS: readonly SeasonAmount[] = [10, 50, null];

const STORAGE_KEY = "lanche-mania:season-amount";
const CHANGE_EVENT = "lanche-mania:season-amount-change";

const choice = {
  subscribe(onChange: () => void) {
    window.addEventListener("storage", onChange);
    window.addEventListener(CHANGE_EVENT, onChange);
    return () => {
      window.removeEventListener("storage", onChange);
      window.removeEventListener(CHANGE_EVENT, onChange);
    };
  },
  read: (): SeasonAmount => SEASON_AMOUNTS.find((amount) => String(amount) === localStorage.getItem(STORAGE_KEY)) ?? null,
  readOnServer: (): SeasonAmount => null,
  write(amount: SeasonAmount) {
    localStorage.setItem(STORAGE_KEY, String(amount));
    window.dispatchEvent(new Event(CHANGE_EVENT));
  },
};

/** The last amount the player chose, remembered per browser: the hand bar changes it and the counter card follows. */
export function useSeasonAmount() {
  const amount = useSyncExternalStore(choice.subscribe, choice.read, choice.readOnServer);
  return { amount, setAmount: choice.write };
}
