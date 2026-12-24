"use client";

import { type FormEvent, useEffect, useRef, useState } from "react";
import { LETTER_MAX_LENGTH, letterLength } from "@/modules/social/client";
import type { NeighborView } from "../../application/snapshot";
import type { LetterInput } from "../action-input";
import { cx, ui } from "../theme";
import { newLetterId } from "./letter-id";
import { LetterSheet } from "./letter-sheet";
import { letterSentText } from "./letter-text";

const FORM_ID = "letter-form";
/** The count only shows up when the paper is ending. */
const COUNT_FROM = 60;

type LetterWriterProps = {
  to: NeighborView;
  pending: boolean;
  /** Answers whether the server took it. */
  onSend: (letter: LetterInput) => Promise<boolean>;
  notify: (text: string) => void;
  onClose: () => void;
};

/** A blank letter to a neighbor. Until the server takes it, only the close button throws away what was written. */
export function LetterWriter({ to, pending, onSend, notify, onClose }: LetterWriterProps) {
  const [text, setText] = useState("");
  const [letterId] = useState(newLetterId);
  const length = letterLength(text);
  const left = LETTER_MAX_LENGTH - length;
  const isBlank = length === 0;

  const isOpen = useRef(true);
  useEffect(() => {
    isOpen.current = true;
    return () => {
      isOpen.current = false;
    };
  }, []);

  // `useOverlayDismiss` leaves Esc to this sheet, which knows whether there is something to lose.
  useEffect(() => {
    if (!isBlank) return;
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isBlank, onClose]);

  const send = async (event: FormEvent) => {
    event.preventDefault();
    if (!(await onSend({ letterId, neighborId: to.id, text }))) return;
    notify(letterSentText(to));
    // Closed while it was on its way, something else may be open by now.
    if (isOpen.current) onClose();
  };

  return (
    <LetterSheet
      title={`Para ${to.displayName}`}
      avatarKey={to.avatarKey}
      detail={`Só ${to.displayName} vai ler`}
      onClose={onClose}
      keepOpen={!isBlank}
      footer={
        <>
          <button type="submit" form={FORM_ID} disabled={pending || isBlank || left < 0} className={cx(ui.button, ui.primary, "flex-1")}>
            Enviar cartinha
          </button>
          {left <= COUNT_FROM && (
            <span className={cx("text-sm font-bold tabular-nums", left < 0 && "text-[#a5352b]")}>
              {left}
              <span className="sr-only"> letras até o fim do papel</span>
            </span>
          )}
        </>
      }
    >
      <form id={FORM_ID} onSubmit={send} className="flex min-h-0 flex-1">
        <textarea
          value={text}
          onChange={(event) => setText(event.target.value)}
          aria-label={`Cartinha para ${to.displayName}`}
          placeholder="Escreva aqui..."
          autoFocus
          className="gm-letter-lines gm-scroll w-full resize-none outline-none"
        />
      </form>
    </LetterSheet>
  );
}
