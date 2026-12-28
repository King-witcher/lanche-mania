"use client";

import { useCallback, useState } from "react";
import type { GameSnapshot } from "../../application/contracts/snapshot";

/** A brand-new player learns to cook first. */
const FIRST_LEVEL_TO_OFFER = 2;

/**
 * The scratch card: it opens by itself from the moment today's place is
 * available until the player closes it, scratched or not. If the day turns with
 * the game open, it is offered again. The missions open it at any time.
 */
export function useDailyCard({ loyalty, progress }: GameSnapshot) {
  const available = progress.level >= FIRST_LEVEL_TO_OFFER;
  const offered = loyalty.canStamp && available;
  const [wasOffered, setWasOffered] = useState(offered);
  const [open, setOpen] = useState(offered);
  if (offered !== wasOffered) {
    setWasOffered(offered);
    if (offered) setOpen(true);
  }
  const show = useCallback(() => setOpen(true), []);
  const close = useCallback(() => setOpen(false), []);
  return { available, open, show, close };
}
