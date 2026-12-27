"use client";

import { type FormEvent, useCallback, useState } from "react";
import { LETTER_MAX_LENGTH, letterLength, type LetterView } from "@/modules/social/client";
import type { NeighborView } from "../../application/contracts/snapshot";
import type { LetterInput } from "../action-input";
import { cx, ui } from "../theme";
import { LetterLines } from "./letter-lines";
import { LetterSheet } from "./letter-sheet";
import { letterSentText } from "./letter-text";
import { newMailId } from "./mail-id";
import { SentAgo } from "./sent-ago";
import { useDraft } from "./use-draft";

const FORM_ID = "letter-form";
/** The count only shows up when the paper is ending. */
const COUNT_FROM = 60;

type LetterWriterProps = {
  to: NeighborView;
  /** The letter being answered: one click away, never on the same paper. */
  replyTo?: LetterView;
  initialText?: string;
  pending: boolean;
  /** Answers whether the server took it. */
  onSend: (letter: LetterInput) => Promise<boolean>;
  /** Sends a present instead, with what was already written. */
  onGift: (note: string) => void;
  notify: (text: string) => void;
  onClose: () => void;
};

/** A blank letter to a neighbor. An answer may turn back to the letter it is for, and what was written waits. Until the server takes it, only the close button throws away what was written. */
export function LetterWriter({ to, replyTo, initialText = "", pending, onSend, onGift, notify, onClose }: LetterWriterProps) {
  const [text, setText] = useState(initialText);
  const [letterId] = useState(newMailId);
  const [isRereading, setIsRereading] = useState(false);
  const backToWriting = useCallback(() => setIsRereading(false), []);
  const length = letterLength(text);
  const left = LETTER_MAX_LENGTH - length;
  const isBlank = length === 0;

  const isOpen = useDraft(isBlank || isRereading, isRereading ? backToWriting : onClose);

  const send = async (event: FormEvent) => {
    event.preventDefault();
    if (!(await onSend({ letterId, neighborId: to.id, text }))) return;
    notify(letterSentText(to));
    // Closed while it was on its way, something else may be open by now.
    if (isOpen.current) onClose();
  };

  if (replyTo && isRereading) {
    return (
      <LetterSheet
        title={`De ${to.displayName}`}
        avatarKey={to.avatarKey}
        detail={<SentAgo at={replyTo.sentAt} />}
        onClose={backToWriting}
        footer={
          // The key keeps it apart from "Enviar", which takes its place: as the same button, this very click would send the letter.
          <button key="back" type="button" onClick={backToWriting} className={cx(ui.button, ui.primary, "flex-1")}>
            Voltar à resposta
          </button>
        }
      >
        <LetterLines text={replyTo.text} />
      </LetterSheet>
    );
  }

  return (
    <LetterSheet
      title={`Para ${to.displayName}`}
      avatarKey={to.avatarKey}
      detail={
        replyTo ? (
          <button type="button" onClick={() => setIsRereading(true)} className="cursor-pointer font-semibold underline underline-offset-2">
            Reler a carta que chegou
          </button>
        ) : (
          `Só ${to.displayName} vai ler`
        )
      }
      onClose={onClose}
      keepOpen={!isBlank}
      footer={
        <>
          <button type="button" onClick={() => onGift(text)} aria-label="Dar um presente" title="Dar um presente" className="gm-icon-btn shrink-0">
            <span aria-hidden className="gm-icon gm-icon-gift block size-9" />
          </button>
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
