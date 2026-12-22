"use client";

import { useCallback, useEffect, useRef, useState } from "react";

const TICK_MS = 250;

/**
 * Server-corrected clock for countdowns. The offset is re-estimated on every
 * snapshot, taking the request midpoint as the moment the server read its clock.
 */
export function useServerClock(initialServerNow: number) {
  const offset = useRef(0);
  const [nowMs, setNowMs] = useState(initialServerNow);

  useEffect(() => {
    offset.current = initialServerNow - Date.now();
    const timer = setInterval(() => setNowMs(Date.now() + offset.current), TICK_MS);
    return () => clearInterval(timer);
  }, [initialServerNow]);

  const adopt = useCallback((serverNow: number, sentAt?: number) => {
    const receivedAt = Date.now();
    const localAtServerRead = sentAt === undefined ? receivedAt : (sentAt + receivedAt) / 2;
    offset.current = serverNow - localAtServerRead;
    setNowMs(receivedAt + offset.current);
  }, []);

  return { nowMs, adopt };
}
