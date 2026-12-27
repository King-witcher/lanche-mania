"use client";

import { createContext, type ReactNode, useContext, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { type IsSame, nowReader } from "./now-reader";
import { createServerClock, type ServerClock } from "./server-clock";

const ClockContext = createContext<ServerClock | null>(null);

/** One clock for the whole screen. Its ticks draw nothing by themselves: only who asks for the time. */
export function ClockProvider({ serverNow, children }: { serverNow: number; children: ReactNode }) {
  const [clock] = useState(() => createServerClock(serverNow));
  useEffect(() => clock.start(), [clock]);
  return <ClockContext value={clock}>{children}</ClockContext>;
}

/** The clock itself, for handlers: they read `now()` at the click, and nothing draws again with it. */
export function useClock(): ServerClock {
  const clock = useContext(ClockContext);
  if (!clock) throw new Error("useClock needs a ClockProvider above it");
  return clock;
}

/**
 * Something that depends on the time: draws again only when it changes, not at
 * every tick. `isSame` for what is not a plain value (`sameContent`).
 */
export function useNowValue<T>(select: (nowMs: number) => T, isSame: IsSame<T> = Object.is): T {
  const clock = useClock();
  const shown = useRef<{ value: T } | null>(null);
  const read = useMemo(() => nowReader(clock, select, isSame, () => shown.current), [clock, select, isSame]);
  const value = useSyncExternalStore(clock.subscribe, read, read);
  useEffect(() => {
    shown.current = { value };
  });
  return value;
}

/** The time itself, for the leaves of the screen only: whoever calls this draws again at every tick, or every `stepMs`. */
export function useNow(stepMs = 1): number {
  return useNowValue((nowMs) => Math.floor(nowMs / stepMs) * stepMs);
}
