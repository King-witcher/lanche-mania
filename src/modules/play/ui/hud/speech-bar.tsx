"use client";

import { type FormEvent, type RefObject, useEffect, useRef, useState } from "react";
import { SPEECH_MAX_LENGTH } from "@/modules/social/client";
import type { Say } from "../presence/use-stroll";
import { cx, ui } from "../theme";
import type { SpeechBarApi } from "./use-speech-bar";

type SpeechBarProps = {
  bar: SpeechBarApi;
  onSay: Say;
  /** Nothing else is open: Enter opens the bar. */
  shortcut: boolean;
};

/** Over the toolbar, only while open. Goes in a `relative flex justify-center` box with it. What the player writes here shows in a balloon over their character, for everybody in the café. */
export function SpeechBar({ bar: { isOpen, input, open, close }, onSay, shortcut }: SpeechBarProps) {

  useEffect(() => {
    if (!shortcut || isOpen) return;
    const onKey = (event: KeyboardEvent) => {
      // Enter on a focused button already clicks that button.
      if (event.key !== "Enter" || event.repeat || event.defaultPrevented || event.target !== document.body) return;
      event.preventDefault();
      open();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [shortcut, isOpen, open]);

  return isOpen ? <SpeechForm input={input} onSay={onSay} onClose={close} /> : null;
}

type SpeechFormProps = { input: RefObject<HTMLInputElement | null>; onSay: Say; onClose: () => void };

/** Stays open after each line, for the next one. */
function SpeechForm({ input, onSay, onClose }: SpeechFormProps) {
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
        ref={input}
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
