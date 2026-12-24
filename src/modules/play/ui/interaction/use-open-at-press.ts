"use client";

import { useCallback, useEffect, useRef } from "react";

/**
 * Whether something was open over the room when the pointer went down: that
 * press is to close it, not to walk. Some of it is already closed by the time
 * the scene hears of the click.
 */
export function useOpenAtPress(isOpen: boolean): () => boolean {
  const latest = useRef(isOpen);
  const atPress = useRef(false);
  useEffect(() => {
    latest.current = isOpen;
  });

  useEffect(() => {
    const onPress = () => {
      atPress.current = latest.current;
    };
    window.addEventListener("pointerdown", onPress, { capture: true });
    return () => window.removeEventListener("pointerdown", onPress, { capture: true });
  }, []);

  return useCallback(() => atPress.current, []);
}
