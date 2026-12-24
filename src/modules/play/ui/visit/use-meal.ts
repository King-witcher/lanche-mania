"use client";

import { type RefObject, useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { SceneHandle } from "../scene/types";

const LOOK_EVERY_MS = 250;
/** An order reaches the scene with the next news of who is there. Never seen by then, it holds nobody. */
const SHOWS_WITHIN_MS = 5_000;

type MealOptions = { visitorId: string; isOpen: boolean; scene: RefObject<SceneHandle | null>; notify: (text: string) => void };

/**
 * Whoever ordered stays at the table until they finish eating (GDD §12).
 * Only this screen holds them: how long a waiter takes is known by the scene
 * alone, and the sale was already done. A café that closes sends them out anyway.
 */
export function useMeal({ visitorId, isOpen, scene, notify }: MealOptions) {
  const [hasOrdered, setHasOrdered] = useState(false);
  const isEating = hasOrdered && isOpen;
  const latest = useRef(isEating);
  useEffect(() => {
    latest.current = isEating;
  });

  useEffect(() => {
    if (!hasOrdered) return;
    const orderedAt = performance.now();
    let wasSeen = false;
    const timer = setInterval(() => {
      const isDining = scene.current?.isDining(visitorId) ?? false;
      wasSeen ||= isDining;
      if (!isDining && (wasSeen || performance.now() - orderedAt > SHOWS_WITHIN_MS)) setHasOrdered(false);
    }, LOOK_EVERY_MS);
    return () => clearInterval(timer);
  }, [hasOrdered, scene, visitorId]);

  /** True, and says why, while they cannot leave the table. */
  const holds = useCallback((): boolean => {
    if (latest.current) notify("Termine de comer antes de sair da mesa.");
    return latest.current;
  }, [notify]);

  const begin = useCallback(() => {
    latest.current = true;
    setHasOrdered(true);
  }, []);
  const cancel = useCallback(() => setHasOrdered(false), []);

  return useMemo(() => ({ isEating, holds, begin, cancel }), [isEating, holds, begin, cancel]);
}

export type Meal = ReturnType<typeof useMeal>;
