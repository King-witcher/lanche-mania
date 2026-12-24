"use client";

import { type FormEvent, useEffect, useRef, useState } from "react";
import { type CorrespondenceLetterView, LETTER_MAX_LENGTH, letterLength } from "@/modules/social/client";
import type { NeighborView } from "../../application/snapshot";
import type { LetterInput } from "../action-input";
import { cx, ui } from "../theme";
import { newLetterId } from "./letter-id";
import { LetterSheet } from "./letter-sheet";
import { letterSentText } from "./letter-text";
import { PastLetters } from "./past-letters";
import { useCorrespondence } from "./use-correspondence";

const FORM_ID = "letter-form";
/** The count only shows up when the paper is ending. */
const COUNT_FROM = 60;

type LetterWriterProps = {
  to: NeighborView;
  /** The letter being answered: it comes first among the past ones. */
  replyTo?: CorrespondenceLetterView;
  nowMs: number;
  pending: boolean;
  /** Answers whether the server took it. */
  onSend: (letter: LetterInput) => Promise<boolean>;
  notify: (text: string) => void;
  onClose: () => void;
};

/** A blank letter to a neighbor, under the ones already exchanged with them. Until the server takes it, only the close button throws away what was written. */
export function LetterWriter({ to, replyTo, nowMs, pending, onSend, notify, onClose }: LetterWriterProps) {
  const [text, setText] = useState("");
  const [letterId] = useState(newLetterId);
  const exchanged = useCorrespondence(to.id);
  const past = replyTo ? [replyTo, ...exchanged.filter(({ id }) => id !== replyTo.id)] : exchanged;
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
      {past.length > 0 && (
        <section aria-label={`Cartinhas entre você e ${to.displayName}`} className="gm-letter-pile gm-scroll">
          <PastLetters letters={past} neighborId={to.id} neighborName={to.displayName} nowMs={nowMs} />
        </section>
      )}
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
