"use client";

import { type FormEvent, useEffect, useRef, useState } from "react";
import { SPEECH_MAX_LENGTH } from "@/modules/social/client";
import type { Say } from "../presence/use-stroll";
import { cx, ui } from "../theme";

type SpeechBarProps = {
  onSay: Say;
  /** Nothing else is open: Enter opens the bar. */
  shortcut: boolean;
};

/** Beside the toolbar, or over it on phones. Goes in a `relative flex justify-center` box with it. What the player writes here shows in a balloon over their character, for everybody in the café. */
export function SpeechBar({ onSay, shortcut }: SpeechBarProps) {
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    if (!shortcut || isOpen) return;
    const onKey = (event: KeyboardEvent) => {
      // Enter on a focused button already clicks that button.
      if (event.key !== "Enter" || event.repeat || event.defaultPrevented || event.target !== document.body) return;
      event.preventDefault();
      setIsOpen(true);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [shortcut, isOpen]);

  if (isOpen) return <SpeechForm onSay={onSay} onClose={() => setIsOpen(false)} />;
  return (
    <button
      type="button"
      data-hud
      onClick={() => setIsOpen(true)}
      title="Falar em voz alta (Enter)"
      className={cx(ui.button, "pointer-events-auto absolute bottom-full mb-6 sm:mb-8 lg:bottom-4 lg:left-full lg:mb-0 lg:ml-3")}
    >
      Falar
    </button>
  );
}

/** Stays open after each line, for the next one. */
function SpeechForm({ onSay, onClose }: { onSay: Say; onClose: () => void }) {
  const [text, setText] = useState("");
  const isSending = useRef(false);

  const speak = async (event: FormEvent) => {
    event.preventDefault();
    if (isSending.current) return;
    if (!text.trim()) return onClose();
    isSending.current = true;
    const wasSaid = await onSay(text);
    isSending.current = false;
    // What they wrote meanwhile is the next line.
    if (wasSaid) setText((current) => (current === text ? "" : current));
  };

  return (
    // On phones the buttons in the corners stand right over the toolbar: the bar goes above them.
    <form
      data-hud
      onSubmit={speak}
      className="pointer-events-auto absolute bottom-full z-10 mb-24 flex w-[min(94vw,28rem)] items-center gap-1.5 sm:mb-28 lg:mb-8"
    >
      <input
        value={text}
        onChange={(event) => setText(event.target.value)}
        onKeyDown={(event) => event.key === "Escape" && onClose()}
        maxLength={SPEECH_MAX_LENGTH}
        autoFocus
        autoComplete="off"
        enterKeyHint="send"
        aria-label="O que o seu personagem fala"
        placeholder="Fale alguma coisa..."
        className="gm-input min-w-0 flex-1 px-3 py-2 text-base font-semibold"
      />
      <button type="submit" className={cx(ui.button, ui.primary)}>
        Falar
      </button>
      <button type="button" onClick={onClose} title="Atalho: Esc" className={ui.button}>
        Fechar
      </button>
    </form>
  );
}
