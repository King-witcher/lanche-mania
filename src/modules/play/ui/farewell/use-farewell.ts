"use client";

import { useCallback, useState } from "react";
import { HOUR } from "@/shared/kernel";
import type { GameSnapshot } from "../../application/contracts/snapshot";
import { sameContent } from "../clock/now-reader";
import { useClock, useNowValue } from "../clock/use-clock";
import { farewellAt } from "./farewell";

/** Who stays and keeps cooking heard it already. */
const QUIET_MS = HOUR;

/**
 * The goodbye to say now, if any. It answers the dish that filled the kitchen, so whoever opens the game with
 * everything already on the fire does not get one: the clock at the top says the same.
 */
export function useFarewell(snapshot: GameSnapshot) {
  const clock = useClock();
  const [quietUntil, setQuietUntil] = useState(snapshot.serverNow);
  const farewell = useNowValue((nowMs) => farewellAt(snapshot, nowMs), sameContent);
  const close = useCallback(() => setQuietUntil(clock.now() + QUIET_MS), [clock]);
  return { farewell: farewell && farewell.filledAt > quietUntil ? farewell : null, close };
}
