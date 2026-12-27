"use client";

import { useNowValue } from "../clock/use-clock";
import { sentAgoText } from "./letter-text";

/** "há 5 min", going on by itself. */
export function SentAgo({ at }: { at: number }) {
  return useNowValue((nowMs) => sentAgoText(at, nowMs));
}
