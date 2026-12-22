"use client";

import { useState } from "react";
import type { GameSnapshot } from "../../application/snapshot";

/** A brand-new player learns to cook first; the card waits in the missions panel. */
const FIRST_LEVEL_TO_OFFER = 2;

/**
 * Whether the loyalty card should be open by itself: from the moment today's
 * stamp is available until the player closes it, stamped or not. If the day
 * turns with the game open, it is offered again.
 */
export function useDailyCard({ loyalty, progress }: GameSnapshot): { open: boolean; close: () => void } {
  const offered = loyalty.canStamp && progress.level >= FIRST_LEVEL_TO_OFFER;
  const [wasOffered, setWasOffered] = useState(offered);
  const [open, setOpen] = useState(offered);
  if (offered !== wasOffered) {
    setWasOffered(offered);
    if (offered) setOpen(true);
  }
  return { open, close: () => setOpen(false) };
}
