"use client";

import { useCallback, useMemo, useRef, useState } from "react";
import { createStore } from "../kit/store";
import { newMailId } from "../letters/mail-id";

/** Other words are another line: only the very same ones, sent again, are the line that may already be there. */
export const draftOf = (text: string) => ({ text, lineId: newMailId() });

/** The bar where the player writes what their character says: a click on the character opens it, or Enter. `canSpeak` false closes it (editing the layout). */
export function useSpeechBar(canSpeak = true) {
  const [isOpen, setIsOpen] = useState(false);
  if (isOpen && !canSpeak) setIsOpen(false);
  /** Outlives the bar: a click outside closes it, and what was written waits for the next time. */
  const [draft] = useState(() => createStore(draftOf("")));
  const input = useRef<HTMLInputElement>(null);
  const open = useCallback(() => {
    setIsOpen(true);
    // Already open, the click on the scene took the focus away.
    input.current?.focus();
  }, []);
  const close = useCallback(() => setIsOpen(false), []);
  return useMemo(() => ({ isOpen, draft, input, open, close }), [isOpen, draft, open, close]);
}

export type SpeechBarApi = ReturnType<typeof useSpeechBar>;
