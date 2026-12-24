"use client";

import { useCallback, useMemo, useRef, useState } from "react";

/** The bar where the player writes what their character says: a click on the character opens it, or Enter. `canSpeak` false closes it (editing the layout). */
export function useSpeechBar(canSpeak = true) {
  const [isOpen, setIsOpen] = useState(false);
  if (isOpen && !canSpeak) setIsOpen(false);
  const input = useRef<HTMLInputElement>(null);
  const open = useCallback(() => {
    setIsOpen(true);
    // Already open, the click on the scene took the focus away.
    input.current?.focus();
  }, []);
  const close = useCallback(() => setIsOpen(false), []);
  return useMemo(() => ({ isOpen, input, open, close }), [isOpen, open, close]);
}

export type SpeechBarApi = ReturnType<typeof useSpeechBar>;
