"use client";

import { type FormEvent, useEffect, useRef, useState } from "react";
import { SPEECH_MAX_LENGTH, speechLength } from "@/modules/social/client";
import { useStore } from "../kit/store";
import type { Say } from "../presence/use-stroll";
import { cx } from "../theme";
import { draftOf, type SpeechBarApi } from "./use-speech-bar";

/** The count only shows up when the balloon is almost full. */
const COUNT_FROM = 30;

type SpeechBarProps = {
  bar: SpeechBarApi;
  onSay: Say;
  /** Nothing else is open: Enter opens the bar. */
  shortcut: boolean;
  /** The owner of the café is not there to hear it: a letter reaches them. */
  absentHost?: { why: string; onWrite: (text: string) => void };
};

/** Over the toolbar, only while open. Goes in a `relative flex justify-center` box with it. What the player writes here shows in a balloon over their character, for everybody in the café. */
export function SpeechBar({ bar, onSay, shortcut, absentHost }: SpeechBarProps) {
  const { isOpen, open } = bar;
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

  return isOpen ? <SpeechForm bar={bar} onSay={onSay} absentHost={absentHost} /> : null;
}

/** One line and it closes. Esc, a click outside or sending nothing close it too, so it has no button for that. */
function SpeechForm({ bar: { draft, input, close }, onSay, absentHost }: Omit<SpeechBarProps, "shortcut">) {
  const { text, lineId } = useStore(draft);
  const form = useRef<HTMLFormElement>(null);
  const [isSending, setIsSending] = useState(false);
  const left = SPEECH_MAX_LENGTH - speechLength(text);
  const isBlank = text.trim() === "";

  useEffect(() => {
    const onPress = ({ target }: PointerEvent) => {
      if (target instanceof Node && !form.current?.contains(target)) close();
    };
    window.addEventListener("pointerdown", onPress, { capture: true });
    return () => window.removeEventListener("pointerdown", onPress, { capture: true });
  }, [close]);

  const speak = async (event: FormEvent) => {
    event.preventDefault();
    if (isSending) return;
    if (isBlank) return close();
    setIsSending(true);
    const wasSaid = await onSay(text, lineId);
    setIsSending(false);
    // Refused, or with no answer, it stays here to try again.
    if (!wasSaid) return;
    draft.set(draftOf(""));
    close();
  };

  /** What was already written goes along. */
  const write = () => {
    draft.set(draftOf(""));
    close();
    absentHost?.onWrite(text);
  };

  return (
    // On phones the buttons in the corners stand right over the toolbar: the bar goes above them.
    <form
      ref={form}
      data-hud
      onSubmit={speak}
      className="gm-speech pointer-events-auto absolute bottom-full z-10 mb-24 flex w-[min(94vw,26rem)] items-center gap-1 sm:mb-28 lg:mb-8"
    >
      {absentHost && (
        <button type="button" onClick={write} className="gm-chip absolute bottom-full left-1/2 mb-2 w-max max-w-full -translate-x-1/2 cursor-pointer px-3 py-1 text-sm">
          <span aria-hidden className="gm-icon gm-icon-letter size-6" />
          <span className="min-w-0">
            {absentHost.why} <span className="underline underline-offset-2">Deixar uma cartinha</span>
          </span>
        </button>
      )}
      <input
        ref={input}
        value={text}
        onChange={(event) => draft.set(draftOf(event.target.value))}
        onKeyDown={(event) => event.key === "Escape" && close()}
        readOnly={isSending}
        maxLength={SPEECH_MAX_LENGTH}
        autoFocus
        autoComplete="off"
        enterKeyHint="send"
        aria-label="O que o seu personagem fala"
        placeholder="Fale alguma coisa..."
        className="min-w-0 flex-1 bg-transparent py-2 pl-4 text-base font-semibold outline-none"
      />
      {left <= COUNT_FROM && (
        <span className={cx("text-sm font-bold tabular-nums", left <= 0 && "text-[#a5352b]")}>
          {left}
          <span className="sr-only"> letras até o fim do balão</span>
        </span>
      )}
      <button type="submit" disabled={isSending} aria-label={isBlank ? "Fechar" : "Falar"} title={isBlank ? "Fechar" : "Falar"} className="gm-icon-btn m-1 grid size-10 shrink-0 place-items-center rounded-full bg-[#8fd6b9]">
        <span aria-hidden className={cx("gm-icon gm-icon-send size-7", (isBlank || isSending) && "opacity-45")} />
      </button>
    </form>
  );
}
