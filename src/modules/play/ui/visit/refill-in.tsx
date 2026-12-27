"use client";

import { useNowValue } from "../clock/use-clock";
import { refillText } from "./refill-text";

/** "em 2 h 15 min", counting down by itself. */
export function RefillIn({ at }: { at: number | null }) {
  return useNowValue((nowMs) => refillText(at, nowMs));
}
